"""
LangGraph workflow definition.

Architecture (multi-step reasoning):
    initializer → planner → executor → evaluator → synthesizer → END
                                ↑            |
                                └────────────┘ (more steps to execute)

initializer: Loads chat_history, user_memory, emotional_context in parallel.
planner:     Decomposes user request into a dependency-aware execution plan.
executor:    Executes steps in parallel by dependency order (service calls / chat).
evaluator:   Conditional edge — more steps? → executor; otherwise → synthesizer.
synthesizer: Orchestrates all step results into the final response (components + text).
"""

import asyncio
import uuid
from typing import Optional

from langgraph.graph import StateGraph, END
from .state import AgentState
from .events import AGUIEmitter
from .nodes import (
    initializer_node,
    planner_node,
    executor_node,
    synthesizer_node,
    should_continue,
)


def create_agent_graph():
    workflow = StateGraph(AgentState)

    workflow.add_node("initializer", initializer_node)
    workflow.add_node("planner", planner_node)
    workflow.add_node("executor", executor_node)
    workflow.add_node("synthesizer", synthesizer_node)

    workflow.set_entry_point("initializer")

    workflow.add_edge("initializer", "planner")
    workflow.add_edge("planner", "executor")
    workflow.add_conditional_edges(
        "executor",
        lambda state: should_continue(state),
        {
            "executor": "executor",
            "synthesizer": "synthesizer",
        },
    )
    workflow.add_edge("synthesizer", END)

    return workflow.compile()


agent_graph = create_agent_graph()


def _build_initial_state(
    user_input: str,
    thread_id: str,
    run_id: str,
    user_id: str = "anonymous",
    selected_services: list[str] | None = None,
    persona_title: str | None = None,
    persona_description: str | None = None,
    event_queue: Optional[asyncio.Queue] = None,
) -> AgentState:
    return {
        "user_input": user_input,
        "thread_id": thread_id,
        "run_id": run_id,
        "user_id": user_id,
        "chat_history": [],
        "selected_services": selected_services,
        "emotional_context": None,
        "persona_title": persona_title,
        "persona_description": persona_description,
        "is_multi_intent": False,
        "sub_tasks": [],
        "execution_plan": None,
        "current_step_index": 0,
        "max_steps": 5,
        "user_memory": None,
        "needs_clarification": False,
        "clarification_question": None,
        "event_queue": event_queue,
        "_emotional_task": None,
        "_plan_message_id": None,
        "response_text": "",
        "response_components": None,
        "response_narrative": None,
        "intents": None,
        "next_node": None,
    }


async def run_agent(
    user_input: str,
    thread_id: str,
    user_id: str = "anonymous",
    selected_services: list[str] | None = None,
    persona_title: str | None = None,
    persona_description: str | None = None,
    event_queue: Optional[asyncio.Queue] = None,
) -> dict:
    run_id = str(uuid.uuid4())
    emitter = AGUIEmitter(event_queue, thread_id, run_id)

    initial_state = _build_initial_state(
        user_input, thread_id, run_id, user_id,
        selected_services, persona_title, persona_description, event_queue,
    )

    await emitter.run_started()
    try:
        result = await agent_graph.ainvoke(initial_state)
    except Exception as e:
        await emitter.run_error(str(e))
        raise
    await emitter.run_finished()

    components = result.get("response_components") or []
    if len(components) == 0:
        component = None
    elif len(components) == 1:
        component = components[0]
    else:
        component = {"layout": "vertical", "children": components}

    return {
        "response": result.get("response_text", ""),
        "intent": result.get("intents", ["chat"])[0] if result.get("intents") else "chat",
        "intents": result.get("intents", []),
        "component": component,
        "components": components,
        "narrative": result.get("response_narrative") or {},
        "sub_tasks": _serialize_sub_tasks(result.get("sub_tasks", [])),
        "is_multi_intent": result.get("is_multi_intent", False),
        "target_services": _collect_plan_services(result.get("execution_plan")),
        "execution_plan": _serialize_plan(result.get("execution_plan")),
        "chat_history": result.get("chat_history", []),
    }


def _serialize_sub_tasks(sub_tasks: list) -> list:
    serialized = []
    for t in sub_tasks:
        serialized.append({
            "task_id": t.get("task_id", ""),
            "query": t.get("query", ""),
            "intent": t.get("intent", "chat"),
            "services_called": t.get("target_services", []),
            "status": t.get("status", "pending"),
            "has_component": t.get("response_component") is not None,
        })
    return serialized


def _serialize_plan(plan: list | None) -> list:
    if not plan:
        return []
    return [
        {
            "step_id": s.get("step_id"),
            "action": s.get("action"),
            "service_id": s.get("service_id"),
            "reason": s.get("reason", ""),
            "status": s.get("status", "pending"),
            "has_component": s.get("component") is not None,
        }
        for s in plan
    ]


def _collect_plan_services(plan: list | None) -> list:
    if not plan:
        return []
    services = []
    for s in plan:
        if s.get("service_id"):
            services.append(s["service_id"])
    return list(set(services))
