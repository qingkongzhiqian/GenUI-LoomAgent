"""FastAPI main application."""
import asyncio
import json
import uuid
from contextlib import asynccontextmanager
from typing import List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from .config import settings
from .database import connect_db, close_db
from .agent import run_agent
from .agent.services import service_registry, load_and_register_services
from .agent.services.executor import ServiceExecutor
from .agent.memory import (
    extract_memories_from_conversation,
    save_extracted_memories,
)
from .models.thread import ThreadCreate as ThreadCreateModel
from .crud.thread import ThreadCRUD
from .crud.message import MessageCRUD
from .crud.memory import MemoryCRUD

ANONYMOUS_USER_ID = "anonymous"


# ============================================================
# App Lifecycle
# ============================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """App lifecycle: connect MongoDB on startup, disconnect on shutdown."""
    import logging
    logger = logging.getLogger("loom")

    logger.info(f"LLM model: {settings.LLM_MODEL}, fast: {settings.LLM_FAST_MODEL}")

    await connect_db()
    try:
        await MemoryCRUD.ensure_indexes()
    except Exception:
        pass

    try:
        stats = await load_and_register_services(service_registry)
        logger.info(f"Services loaded: {stats}")
    except Exception as e:
        logger.error(f"Failed to load services: {e}")

    yield

    executor = ServiceExecutor()
    await executor.close()
    await close_db()


app = FastAPI(title="GenUI-LoomAgent Backend", version="2.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=86400,
)


# ============================================================
# Request / response models
# ============================================================

class Message(BaseModel):
    role: str
    content: str


class ComponentAction(BaseModel):
    type: str
    componentName: str
    payload: dict = {}


class AppContext(BaseModel):
    viewHistory: List[str] = []
    preferences: dict = {}


class BehaviorSignals(BaseModel):
    avgMessageLength: int = 0
    shortMessageStreak: int = 0
    lastMessageIntervalSec: int = 0


class EnvironmentContext(BaseModel):
    currentHour: int = 0
    dayOfWeek: int = 0
    isWeekend: bool = False
    sessionCount: int = 1
    daysSinceLastVisit: int = 0
    messageCountInSession: int = 0
    isFirstMessageToday: bool = False
    behavior: Optional[BehaviorSignals] = None


class ChatRequest(BaseModel):
    messages: List[Message]
    thread_id: Optional[str] = None
    action: Optional[ComponentAction] = None
    context: Optional[AppContext] = None
    selected_services: Optional[List[str]] = None
    persona_title: Optional[str] = None
    persona_description: Optional[str] = None


class ThreadCreateRequest(BaseModel):
    title: Optional[str] = "New Chat"


# ============================================================
# Helpers
# ============================================================


def extract_component(content: str) -> Optional[dict]:
    """Extract component JSON from LLM response text."""
    try:
        if "```json" in content:
            start = content.find("```json") + 7
            end = content.find("```", start)
            if end > start:
                data = json.loads(content[start:end].strip())
                comp = data.get("component")
                if isinstance(comp, dict) and "name" in comp:
                    return comp
                if isinstance(comp, str) and "props" in data:
                    return {"name": comp, "props": data["props"]}
                return comp if isinstance(comp, dict) else None
    except (json.JSONDecodeError, ValueError):
        pass
    return None


def _merge_components(components: list) -> Optional[dict]:
    """Merge a list of components into a single component."""
    if not components:
        return None
    if len(components) == 1:
        return components[0]
    return {"layout": "vertical", "children": components}


# ============================================================
# Services API
# ============================================================

@app.get("/health")
async def health():
    return {"status": "healthy", "version": "2.1.0"}


@app.get("/api/services")
async def list_services():
    """Return detailed info for all registered services."""
    services = service_registry.list_all()
    return [
        {
            "id": s.id,
            "name": s.name,
            "description": s.description,
            "type": s.service_type,
            "enabled": s.enabled,
            "parameters_schema": s.parameters_schema or None,
        }
        for s in services
    ]


@app.get("/api/services/enabled")
async def list_enabled_services():
    """Return enabled services (lightweight, for frontend service selector)."""
    services = service_registry.list_enabled()
    return [
        {
            "id": s.id,
            "name": s.name,
            "description": s.description,
            "type": s.service_type,
        }
        for s in services
    ]


# ============================================================
# Chat endpoints
# ============================================================

@app.post("/api/chat")
async def chat(request: ChatRequest):
    """Chat endpoint — agent handles all context loading internally."""
    user_input = request.messages[-1].content if request.messages else ""
    thread_id = await ThreadCRUD.ensure_thread(request.thread_id, ANONYMOUS_USER_ID)

    try:
        result = await run_agent(
            user_input,
            thread_id=thread_id,
            user_id=ANONYMOUS_USER_ID,
            selected_services=request.selected_services,
            persona_title=request.persona_title,
            persona_description=request.persona_description,
        )
    except Exception as e:
        err_msg = str(e)
        if "apiKey" in err_msg or "authentication" in err_msg.lower():
            raise HTTPException(503, "API Key not configured or invalid")
        raise HTTPException(500, f"Agent execution failed: {err_msg}")

    response_text = result.get("response", "")
    components = result.get("components", [])
    component = result.get("component") or extract_component(response_text)
    intents = result.get("intents", [])
    sub_tasks = result.get("sub_tasks", [])
    is_multi_intent = result.get("is_multi_intent", False)
    narrative = result.get("narrative", {})

    await MessageCRUD.save_pair(
        thread_id=thread_id,
        user_id=ANONYMOUS_USER_ID,
        user_content=request.messages[-1].content if request.messages else "",
        assistant_content=response_text,
        component=component,
        components=components if components else None,
        action=request.action.model_dump() if request.action else None,
        intent=intents[0] if intents else result.get("intent"),
        intents=intents if intents else None,
        sub_tasks=sub_tasks if sub_tasks else None,
        is_multi_intent=is_multi_intent,
    )
    await ThreadCRUD.update_on_message(
        thread_id,
        preview=response_text[:50],
        title=request.messages[-1].content[:20] if request.messages and not request.thread_id else None,
    )

    return {
        "id": f"chatcmpl-{uuid.uuid4().hex[:12]}",
        "thread_id": thread_id,
        "message": response_text,
        "component": component,
        "components": components,
        "narrative": narrative,
        "intent": intents[0] if intents else result.get("intent"),
        "intents": intents,
        "sub_tasks": sub_tasks,
        "is_multi_intent": is_multi_intent,
    }


@app.post("/api/chat/stream")
async def chat_stream(request: ChatRequest):
    """AG-UI compatible streaming endpoint.

    Events from the agent are already encoded as SSE strings by EventEncoder,
    so we yield them directly.  RunStarted / RunFinished bracket the stream.
    """

    async def generate():
        user_input = request.messages[-1].content if request.messages else ""

        try:
            tid = await ThreadCRUD.ensure_thread(request.thread_id, ANONYMOUS_USER_ID)
            event_queue: asyncio.Queue = asyncio.Queue()

            agent_task = asyncio.ensure_future(
                run_agent(
                    user_input,
                    thread_id=tid,
                    user_id=ANONYMOUS_USER_ID,
                    selected_services=request.selected_services,
                    persona_title=request.persona_title,
                    persona_description=request.persona_description,
                    event_queue=event_queue,
                )
            )

            while not agent_task.done():
                try:
                    sse_line = await asyncio.wait_for(event_queue.get(), timeout=0.1)
                    yield sse_line
                except asyncio.TimeoutError:
                    continue

            result = agent_task.result()

            while not event_queue.empty():
                try:
                    sse_line = event_queue.get_nowait()
                    yield sse_line
                except asyncio.QueueEmpty:
                    break

            response_text = result.get("response", "")
            components = result.get("components", [])
            final_component = result.get("component") or _merge_components(components)
            intents = result.get("intents", [])
            sub_tasks = result.get("sub_tasks", [])
            is_multi = result.get("is_multi_intent", False)

            async def _persist():
                await MessageCRUD.save_pair(
                    thread_id=tid,
                    user_id=ANONYMOUS_USER_ID,
                    user_content=request.messages[-1].content if request.messages else "",
                    assistant_content=response_text,
                    component=final_component,
                    components=components if components else None,
                    action=request.action.model_dump() if request.action else None,
                    intent=intents[0] if intents else None,
                    intents=intents if intents else None,
                    sub_tasks=sub_tasks if sub_tasks else None,
                    is_multi_intent=is_multi,
                )
                await ThreadCRUD.update_on_message(
                    tid,
                    preview=response_text[:50],
                    title=request.messages[-1].content[:20] if request.messages and not request.thread_id else None,
                )

            async def _extract_and_save_memories():
                try:
                    chat_history = result.get("chat_history", [])
                    extracted = await extract_memories_from_conversation(
                        chat_history, user_input
                    )
                    if extracted:
                        await save_extracted_memories(ANONYMOUS_USER_ID, extracted, tid)
                except Exception:
                    pass

            asyncio.create_task(_persist())
            asyncio.create_task(_extract_and_save_memories())

        except Exception as e:
            import traceback
            traceback.print_exc()
            from ag_ui.core import RunErrorEvent, EventType
            from ag_ui.encoder import EventEncoder
            encoder = EventEncoder()
            err_msg = str(e)
            if "apiKey" in err_msg or "authentication" in err_msg.lower():
                err_msg = "API Key not configured or invalid"
            yield encoder.encode(RunErrorEvent(
                type=EventType.RUN_ERROR,
                message=f"Agent execution failed: {err_msg}",
            ))

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )


# ============================================================
# Thread management
# ============================================================

@app.get("/api/threads")
async def list_threads():
    """List all threads."""
    threads = await ThreadCRUD.list_by_user(ANONYMOUS_USER_ID)
    return [t.model_dump() for t in threads]


@app.post("/api/threads")
async def create_thread(request: ThreadCreateRequest):
    """Create a new thread."""
    thread = await ThreadCRUD.create(ANONYMOUS_USER_ID, ThreadCreateModel(title=request.title))
    return thread.model_dump()


@app.get("/api/threads/{thread_id}")
async def get_thread(thread_id: str):
    """Get a specific thread."""
    thread = await ThreadCRUD.get(thread_id, ANONYMOUS_USER_ID)
    if not thread:
        raise HTTPException(404, "Thread not found")
    return thread.model_dump()


@app.get("/api/threads/{thread_id}/messages")
async def get_thread_messages(thread_id: str):
    """Get all messages in a thread."""
    thread = await ThreadCRUD.get(thread_id, ANONYMOUS_USER_ID)
    if not thread:
        raise HTTPException(404, "Thread not found")

    messages = await MessageCRUD.list_by_thread(thread_id)
    return [m.model_dump() for m in messages]


@app.delete("/api/threads/{thread_id}")
async def delete_thread(thread_id: str):
    """Delete a thread."""
    deleted = await ThreadCRUD.delete(thread_id, ANONYMOUS_USER_ID)
    if not deleted:
        raise HTTPException(404, "Thread not found")
    return {"success": True}


# ============================================================
# Test endpoints (no auth required)
# ============================================================

MOCK_COMPONENTS = {
    "DetailPanel": {
        "name": "DetailPanel",
        "props": {
            "title": "Test Panel",
            "sections": [
                {"label": "Status", "value": "OK"},
                {"label": "Version", "value": "2.1.0"},
                {"label": "Services", "value": "Ready"},
            ],
        },
    },
}


@app.get("/api/test/components")
async def list_test_components():
    return {"components": list(MOCK_COMPONENTS.keys())}


@app.post("/api/test/component/{name}")
async def test_component(name: str):
    component_data = MOCK_COMPONENTS.get(name)
    if not component_data:
        raise HTTPException(404, f"Component not found: {name}")
    return {"id": f"test-{name}", "thread_id": "test_thread", "message": f"Test component: {name}", "component": component_data, "intent": "test"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host=settings.HOST, port=settings.PORT)
