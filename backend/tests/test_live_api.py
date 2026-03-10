"""Live API tests — run against a running backend server.

Usage:
    1. Start backend:  cd backend && python -m app.main
    2. Run tests:      cd backend && python -m pytest tests/test_live_api.py -v -s

Set BASE_URL env var to override the default (http://localhost:8000).
"""

import os
import json

import httpx
import pytest

BASE_URL = os.getenv("BASE_URL", "http://localhost:8000")


def api(path: str) -> str:
    return f"{BASE_URL}{path}"


# ═══════════ Health ═══════════


def test_health():
    r = httpx.get(api("/health"))
    assert r.status_code == 200
    d = r.json()
    assert d["status"] == "healthy"
    print(f"OK version: {d['version']}")


# ═══════════ Services ═══════════


def test_list_services():
    r = httpx.get(api("/api/services"))
    assert r.status_code == 200
    services = r.json()
    print(f"OK registered services: {len(services)}")
    for s in services:
        print(f"   - {s['id']}: {s['name']} ({s['type']}, enabled={s['enabled']})")


def test_list_enabled_services():
    r = httpx.get(api("/api/services/enabled"))
    assert r.status_code == 200
    services = r.json()
    print(f"OK enabled services: {len(services)}")


# ═══════════ Test Components ═══════════


def test_list_test_components():
    r = httpx.get(api("/api/test/components"))
    assert r.status_code == 200
    print(f"OK test components: {r.json()['components']}")


def test_render_detail_panel():
    r = httpx.post(api("/api/test/component/DetailPanel"))
    assert r.status_code == 200
    data = r.json()
    assert data["component"]["name"] == "DetailPanel"
    print(f"OK DetailPanel rendered: {json.dumps(data['component']['props'], ensure_ascii=False)}")


def test_render_unknown_component():
    r = httpx.post(api("/api/test/component/Unknown"))
    assert r.status_code == 404


# ═══════════ Thread CRUD ═══════════


class TestThreadLifecycle:
    """Thread create -> get -> list -> delete flow."""

    thread_id: str = ""

    def test_01_create(self):
        r = httpx.post(api("/api/threads"), json={"title": "API Test Chat"})
        assert r.status_code == 200
        data = r.json()
        TestThreadLifecycle.thread_id = data["id"]
        assert data["title"] == "API Test Chat"
        print(f"OK created thread: {data['id']}")

    def test_02_get(self):
        tid = TestThreadLifecycle.thread_id
        assert tid, "thread_id not set, run test_01_create first"
        r = httpx.get(api(f"/api/threads/{tid}"))
        assert r.status_code == 200
        assert r.json()["id"] == tid
        print(f"OK fetched thread: {tid}")

    def test_03_list(self):
        r = httpx.get(api("/api/threads"))
        assert r.status_code == 200
        threads = r.json()
        assert any(t["id"] == TestThreadLifecycle.thread_id for t in threads)
        print(f"OK thread list contains {len(threads)} items")

    def test_04_messages_empty(self):
        tid = TestThreadLifecycle.thread_id
        r = httpx.get(api(f"/api/threads/{tid}/messages"))
        assert r.status_code == 200
        print(f"OK messages count: {len(r.json())}")

    def test_05_delete(self):
        tid = TestThreadLifecycle.thread_id
        r = httpx.delete(api(f"/api/threads/{tid}"))
        assert r.status_code == 200
        assert r.json()["success"] is True
        print(f"OK deleted thread: {tid}")

    def test_06_get_deleted(self):
        tid = TestThreadLifecycle.thread_id
        r = httpx.get(api(f"/api/threads/{tid}"))
        assert r.status_code == 404
        print("OK deleted thread returns 404")


# ═══════════ Chat (non-streaming) ═══════════


class TestChat:
    """Chat endpoint tests (requires LLM key configured)."""

    thread_id: str = ""

    def test_01_simple_chat(self):
        r = httpx.post(
            api("/api/chat"),
            json={"messages": [{"role": "user", "content": "Hello, reply briefly"}]},
            timeout=60,
        )
        assert r.status_code == 200
        data = r.json()
        TestChat.thread_id = data["thread_id"]
        print(f"OK chat reply: {data['message'][:80]}...")
        print(f"   intent: {data.get('intent')}")
        print(f"   thread_id: {data['thread_id']}")

    def test_02_chat_with_history(self):
        r = httpx.post(
            api("/api/chat"),
            json={
                "messages": [
                    {"role": "user", "content": "Hello"},
                    {"role": "assistant", "content": "Hi there!"},
                    {"role": "user", "content": "What is 1+1? Reply briefly"},
                ],
                "thread_id": TestChat.thread_id,
            },
            timeout=60,
        )
        assert r.status_code == 200
        data = r.json()
        print(f"OK multi-turn reply: {data['message'][:80]}...")

    def test_03_cleanup(self):
        if TestChat.thread_id:
            httpx.delete(api(f"/api/threads/{TestChat.thread_id}"))
            print(f"OK cleaned up thread: {TestChat.thread_id}")


# ═══════════ Chat Stream (SSE) ═══════════


def test_chat_stream():
    """Test SSE streaming endpoint."""
    with httpx.stream(
        "POST",
        api("/api/chat/stream"),
        json={"messages": [{"role": "user", "content": "Hello, reply briefly"}]},
        timeout=60,
    ) as resp:
        assert resp.status_code == 200
        assert "text/event-stream" in resp.headers.get("content-type", "")

        events = []
        for line in resp.iter_lines():
            line = line.strip()
            if line.startswith("data: "):
                event = json.loads(line[6:])
                events.append(event)
                event_type = event.get("event", "")
                if event_type:
                    print(f"  SSE {event_type}: node={event.get('node', '')}")
                if event.get("done"):
                    print(f"  OK stream complete: {event.get('final_content', '')[:60]}...")
                    break
                if "error" in event:
                    print(f"  ERROR: {event['error']}")
                    break

        assert len(events) >= 1
        final = events[-1]
        assert final.get("done") is True or "error" in final

    # Cleanup
    if events and events[-1].get("thread_id"):
        httpx.delete(api(f"/api/threads/{events[-1]['thread_id']}"))


# ═══════════ Validation ═══════════


def test_chat_missing_messages():
    r = httpx.post(api("/api/chat"), json={})
    assert r.status_code == 422
    print("OK missing messages returns 422")


def test_chat_bad_message_schema():
    r = httpx.post(api("/api/chat"), json={"messages": [{"bad": "data"}]})
    assert r.status_code == 422
    print("OK bad message schema returns 422")


def test_get_nonexistent_thread():
    r = httpx.get(api("/api/threads/does_not_exist"))
    assert r.status_code == 404
    print("OK nonexistent thread returns 404")
