"""API endpoint integration tests.

Run:  cd backend && python -m pytest tests/test_api.py -v
"""

import json
from unittest.mock import AsyncMock, patch, MagicMock
from datetime import datetime

import pytest

from .conftest import MOCK_THREAD, MOCK_AGENT_RESULT


# ════════════════════════════════════════════════════════════
# Health & Meta
# ════════════════════════════════════════════════════════════


@pytest.mark.anyio
async def test_health(client):
    resp = await client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "healthy"
    assert "version" in data


# ════════════════════════════════════════════════════════════
# Services
# ════════════════════════════════════════════════════════════


@pytest.mark.anyio
async def test_list_services(client):
    resp = await client.get("/api/services")
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


@pytest.mark.anyio
async def test_list_enabled_services(client):
    resp = await client.get("/api/services/enabled")
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


# ════════════════════════════════════════════════════════════
# Thread CRUD
# ════════════════════════════════════════════════════════════


@pytest.mark.anyio
async def test_create_thread(client, mock_db):
    resp = await client.post("/api/threads", json={"title": "My Test Chat"})
    assert resp.status_code == 200
    data = resp.json()
    assert "id" in data
    assert data["title"] == "My Test Chat"


@pytest.mark.anyio
async def test_create_thread_default_title(client):
    resp = await client.post("/api/threads", json={})
    assert resp.status_code == 200
    data = resp.json()
    assert data["title"] == "New Chat"


@pytest.mark.anyio
async def test_list_threads(client):
    resp = await client.get("/api/threads")
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


@pytest.mark.anyio
async def test_get_thread_not_found(client):
    resp = await client.get("/api/threads/nonexistent_id")
    assert resp.status_code == 404


@pytest.mark.anyio
async def test_get_thread_found(client, mock_db):
    mock_db.threads.find_one = AsyncMock(return_value={**MOCK_THREAD})
    resp = await client.get("/api/threads/thread_abc123")
    assert resp.status_code == 200
    data = resp.json()
    assert data["id"] == "thread_abc123"
    assert data["title"] == "Test Chat"


@pytest.mark.anyio
async def test_delete_thread(client, mock_db):
    mock_db.threads.delete_one = AsyncMock(
        return_value=MagicMock(deleted_count=1)
    )
    resp = await client.delete("/api/threads/thread_abc123")
    assert resp.status_code == 200
    assert resp.json()["success"] is True


@pytest.mark.anyio
async def test_delete_thread_not_found(client, mock_db):
    mock_db.threads.delete_one = AsyncMock(
        return_value=MagicMock(deleted_count=0)
    )
    resp = await client.delete("/api/threads/nonexistent")
    assert resp.status_code == 404


# ════════════════════════════════════════════════════════════
# Thread Messages
# ════════════════════════════════════════════════════════════


@pytest.mark.anyio
async def test_get_messages_thread_not_found(client):
    resp = await client.get("/api/threads/nonexistent/messages")
    assert resp.status_code == 404


@pytest.mark.anyio
async def test_get_messages_empty(client, mock_db):
    mock_db.threads.find_one = AsyncMock(return_value={**MOCK_THREAD})
    resp = await client.get("/api/threads/thread_abc123/messages")
    assert resp.status_code == 200
    assert resp.json() == []


# ════════════════════════════════════════════════════════════
# Test Components
# ════════════════════════════════════════════════════════════


@pytest.mark.anyio
async def test_list_test_components(client):
    resp = await client.get("/api/test/components")
    assert resp.status_code == 200
    data = resp.json()
    assert "components" in data
    assert "DetailPanel" in data["components"]


@pytest.mark.anyio
async def test_render_test_component(client):
    resp = await client.post("/api/test/component/DetailPanel")
    assert resp.status_code == 200
    data = resp.json()
    assert data["component"]["name"] == "DetailPanel"
    assert "props" in data["component"]
    assert data["thread_id"] == "test_thread"


@pytest.mark.anyio
async def test_render_unknown_component(client):
    resp = await client.post("/api/test/component/NonExistent")
    assert resp.status_code == 404


# ════════════════════════════════════════════════════════════
# Chat (non-streaming)
# ════════════════════════════════════════════════════════════


@pytest.mark.anyio
async def test_chat_basic(client, mock_db):
    mock_db.threads.find_one = AsyncMock(return_value={**MOCK_THREAD})

    with patch("app.main.run_agent", new_callable=AsyncMock, return_value=MOCK_AGENT_RESULT):
        resp = await client.post(
            "/api/chat",
            json={
                "messages": [{"role": "user", "content": "hello"}],
                "thread_id": "thread_abc123",
            },
        )

    assert resp.status_code == 200
    data = resp.json()
    assert "message" in data
    assert "thread_id" in data
    assert data["message"] == "Hello! How can I help you?"


@pytest.mark.anyio
async def test_chat_with_action(client, mock_db):
    mock_db.threads.find_one = AsyncMock(return_value={**MOCK_THREAD})

    with patch("app.main.run_agent", new_callable=AsyncMock, return_value=MOCK_AGENT_RESULT):
        resp = await client.post(
            "/api/chat",
            json={
                "messages": [{"role": "user", "content": "view details"}],
                "thread_id": "thread_abc123",
                "action": {
                    "type": "click",
                    "componentName": "DetailPanel",
                    "payload": {"id": "123"},
                },
            },
        )

    assert resp.status_code == 200


@pytest.mark.anyio
async def test_chat_with_context(client, mock_db):
    mock_db.threads.find_one = AsyncMock(return_value={**MOCK_THREAD})

    with patch("app.main.run_agent", new_callable=AsyncMock, return_value=MOCK_AGENT_RESULT):
        resp = await client.post(
            "/api/chat",
            json={
                "messages": [{"role": "user", "content": "recommend something"}],
                "thread_id": "thread_abc123",
                "context": {
                    "viewHistory": ["page_a", "page_b"],
                    "preferences": {"theme": "dark"},
                },
            },
        )

    assert resp.status_code == 200


@pytest.mark.anyio
async def test_chat_with_selected_services(client, mock_db):
    mock_db.threads.find_one = AsyncMock(return_value={**MOCK_THREAD})

    with patch("app.main.run_agent", new_callable=AsyncMock, return_value=MOCK_AGENT_RESULT):
        resp = await client.post(
            "/api/chat",
            json={
                "messages": [{"role": "user", "content": "how is the weather today"}],
                "thread_id": "thread_abc123",
                "selected_services": ["weather", "search"],
            },
        )

    assert resp.status_code == 200
    data = resp.json()
    assert data["intent"] == "chat"


@pytest.mark.anyio
async def test_chat_with_env_context(client, mock_db):
    mock_db.threads.find_one = AsyncMock(return_value={**MOCK_THREAD})

    with patch("app.main.run_agent", new_callable=AsyncMock, return_value=MOCK_AGENT_RESULT):
        resp = await client.post(
            "/api/chat",
            json={
                "messages": [{"role": "user", "content": "good morning"}],
                "thread_id": "thread_abc123",
                "env_context": {
                    "currentHour": 8,
                    "dayOfWeek": 3,
                    "isWeekend": False,
                    "sessionCount": 5,
                    "daysSinceLastVisit": 1,
                    "messageCountInSession": 0,
                    "isFirstMessageToday": True,
                },
            },
        )

    assert resp.status_code == 200


@pytest.mark.anyio
async def test_chat_creates_thread_if_missing(client, mock_db):
    """When no thread_id is provided, a new thread is created."""
    with patch("app.main.run_agent", new_callable=AsyncMock, return_value=MOCK_AGENT_RESULT):
        resp = await client.post(
            "/api/chat",
            json={"messages": [{"role": "user", "content": "hello"}]},
        )

    assert resp.status_code == 200
    assert resp.json()["thread_id"].startswith("thread_")


@pytest.mark.anyio
async def test_chat_agent_error_api_key(client, mock_db):
    """Agent raises API key error -> HTTP 503."""
    mock_db.threads.find_one = AsyncMock(return_value={**MOCK_THREAD})

    with patch(
        "app.main.run_agent",
        new_callable=AsyncMock,
        side_effect=Exception("Invalid apiKey provided"),
    ):
        resp = await client.post(
            "/api/chat",
            json={
                "messages": [{"role": "user", "content": "hello"}],
                "thread_id": "thread_abc123",
            },
        )

    assert resp.status_code == 503


@pytest.mark.anyio
async def test_chat_agent_error_generic(client, mock_db):
    """Agent raises a generic error -> HTTP 500."""
    mock_db.threads.find_one = AsyncMock(return_value={**MOCK_THREAD})

    with patch(
        "app.main.run_agent",
        new_callable=AsyncMock,
        side_effect=Exception("Something went wrong"),
    ):
        resp = await client.post(
            "/api/chat",
            json={
                "messages": [{"role": "user", "content": "hello"}],
                "thread_id": "thread_abc123",
            },
        )

    assert resp.status_code == 500


# ════════════════════════════════════════════════════════════
# Chat Stream (SSE)
# ════════════════════════════════════════════════════════════


@pytest.mark.anyio
async def test_chat_stream(client, mock_db):
    """Stream endpoint should return text/event-stream with SSE events."""
    mock_db.threads.find_one = AsyncMock(return_value={**MOCK_THREAD})

    with patch("app.main.run_agent", new_callable=AsyncMock, return_value=MOCK_AGENT_RESULT):
        resp = await client.post(
            "/api/chat/stream",
            json={
                "messages": [{"role": "user", "content": "hello"}],
                "thread_id": "thread_abc123",
            },
        )

    assert resp.status_code == 200
    assert "text/event-stream" in resp.headers.get("content-type", "")

    events = []
    for line in resp.text.strip().split("\n"):
        line = line.strip()
        if line.startswith("data: "):
            events.append(json.loads(line[6:]))

    assert len(events) >= 1
    assert events[-1]["done"] is True
    assert "final_content" in events[-1]


@pytest.mark.anyio
async def test_chat_stream_error(client, mock_db):
    """Stream endpoint should yield an error event on failure."""
    mock_db.threads.find_one = AsyncMock(return_value={**MOCK_THREAD})

    with patch(
        "app.main.run_agent",
        new_callable=AsyncMock,
        side_effect=Exception("boom"),
    ):
        resp = await client.post(
            "/api/chat/stream",
            json={
                "messages": [{"role": "user", "content": "hello"}],
                "thread_id": "thread_abc123",
            },
        )

    assert resp.status_code == 200
    for line in resp.text.strip().split("\n"):
        if line.startswith("data: "):
            event = json.loads(line[6:])
            if "error" in event:
                assert "boom" in event["error"]
                break
    else:
        pytest.fail("Expected an error event in SSE stream")


# ════════════════════════════════════════════════════════════
# Request Validation
# ════════════════════════════════════════════════════════════


@pytest.mark.anyio
async def test_chat_empty_messages(client):
    """Missing messages field should trigger 422."""
    resp = await client.post("/api/chat", json={})
    assert resp.status_code == 422


@pytest.mark.anyio
async def test_chat_invalid_message_format(client):
    """Invalid message object should trigger 422."""
    resp = await client.post(
        "/api/chat",
        json={"messages": [{"invalid_field": "test"}]},
    )
    assert resp.status_code == 422


@pytest.mark.anyio
async def test_create_thread_invalid_body(client):
    """Non-JSON body should trigger 422."""
    resp = await client.post(
        "/api/threads",
        content="not json",
        headers={"content-type": "application/json"},
    )
    assert resp.status_code == 422


# ════════════════════════════════════════════════════════════
# Full Flow: create -> chat -> messages -> delete
# ════════════════════════════════════════════════════════════


@pytest.mark.anyio
async def test_full_conversation_flow(client, mock_db):
    """End-to-end: create thread -> send message -> get messages -> delete thread."""

    # 1. Create thread
    resp = await client.post("/api/threads", json={"title": "E2E Test"})
    assert resp.status_code == 200
    thread = resp.json()
    thread_id = thread["id"]

    # 2. Chat
    mock_db.threads.find_one = AsyncMock(
        return_value={**MOCK_THREAD, "id": thread_id}
    )
    with patch("app.main.run_agent", new_callable=AsyncMock, return_value=MOCK_AGENT_RESULT):
        resp = await client.post(
            "/api/chat",
            json={
                "messages": [{"role": "user", "content": "test message"}],
                "thread_id": thread_id,
            },
        )
    assert resp.status_code == 200
    assert resp.json()["thread_id"] == thread_id

    # 3. List messages
    resp = await client.get(f"/api/threads/{thread_id}/messages")
    assert resp.status_code == 200

    # 4. Delete thread
    mock_db.threads.delete_one = AsyncMock(
        return_value=MagicMock(deleted_count=1)
    )
    resp = await client.delete(f"/api/threads/{thread_id}")
    assert resp.status_code == 200
    assert resp.json()["success"] is True
