"""Shared fixtures for backend API tests."""

import asyncio
from unittest.mock import AsyncMock, MagicMock, patch
from datetime import datetime

import pytest
import httpx
from httpx import ASGITransport


@pytest.fixture(scope="session")
def event_loop():
    loop = asyncio.new_event_loop()
    yield loop
    loop.close()


@pytest.fixture()
def mock_db():
    """Mock MongoDB so tests run without a real database."""
    db = MagicMock()

    async_cursor = MagicMock()
    async_cursor.__aiter__ = lambda self: self
    async_cursor.__anext__ = AsyncMock(side_effect=StopAsyncIteration)
    async_cursor.sort = MagicMock(return_value=async_cursor)
    async_cursor.limit = MagicMock(return_value=async_cursor)

    for collection_name in ("threads", "messages", "user_memories"):
        col = MagicMock()
        col.find = MagicMock(return_value=async_cursor)
        col.find_one = AsyncMock(return_value=None)
        col.insert_one = AsyncMock(
            return_value=MagicMock(inserted_id="mock_id")
        )
        col.insert_many = AsyncMock(
            return_value=MagicMock(inserted_ids=["m1", "m2"])
        )
        col.update_one = AsyncMock()
        col.update_many = AsyncMock()
        col.delete_one = AsyncMock(
            return_value=MagicMock(deleted_count=1)
        )
        col.delete_many = AsyncMock()
        col.count_documents = AsyncMock(return_value=0)
        col.create_index = AsyncMock()
        setattr(db, collection_name, col)

    return db


@pytest.fixture()
def app(mock_db):
    """Create a FastAPI app with mocked dependencies."""
    with (
        patch("app.database.connect_db", new_callable=AsyncMock),
        patch("app.database.close_db", new_callable=AsyncMock),
        patch("app.database.get_db", return_value=mock_db),
        patch("app.crud.memory.get_db", return_value=mock_db),
        patch("app.crud.thread.get_db", return_value=mock_db),
        patch("app.crud.message.get_db", return_value=mock_db),
        patch(
            "app.agent.services.load_and_register_services",
            new_callable=AsyncMock,
            return_value={"loaded": 0, "skipped": 0},
        ),
        patch(
            "app.agent.services.executor.ServiceExecutor.close",
            new_callable=AsyncMock,
        ),
    ):
        from app.main import app as fastapi_app
        yield fastapi_app


@pytest.fixture()
async def client(app):
    """Async HTTP client bound to the test app."""
    transport = ASGITransport(app=app)
    async with httpx.AsyncClient(
        transport=transport, base_url="http://test"
    ) as c:
        yield c


# ── Reusable mock data ──────────────────────────────────────

MOCK_THREAD = {
    "id": "thread_abc123",
    "user_id": "anonymous",
    "title": "Test Chat",
    "selected_services": [],
    "message_count": 0,
    "last_message_preview": "",
    "created_at": datetime.now(),
    "updated_at": datetime.now(),
}

MOCK_AGENT_RESULT = {
    "response": "Hello! How can I help you?",
    "intent": "chat",
    "intents": ["chat"],
    "component": None,
    "components": [],
    "narrative": {},
    "sub_tasks": [],
    "is_multi_intent": False,
    "target_services": [],
    "execution_plan": [],
}
