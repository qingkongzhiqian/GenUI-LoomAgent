"""
Initializer node — loads all context data in parallel before planning.

Runs at the start of the agent graph. Computes/fetches:
  - chat_history (from thread messages in DB)
  - user_memory (from user_memories collection)
  - env_context (computed from DB: time, session stats, behavior signals)
  - emotional_context (LLM analysis of env signals + recent messages)

This keeps the API layer thin and the agent self-contained.
"""

import asyncio
import logging
from datetime import datetime, timedelta
from typing import Optional

from ..state import AgentState
from ..events import build_emitter
from ..emotional import build_emotional_context
from ..memory import load_user_memory
from ...crud.message import MessageCRUD
from ...crud.thread import ThreadCRUD

logger = logging.getLogger(__name__)


async def initializer_node(state: AgentState) -> AgentState:
    """Load chat history, user memory, env context, and emotional context."""
    thread_id = state.get("thread_id", "")
    user_id = state.get("user_id", "")
    emitter = build_emitter(state)

    await emitter.step_started("initializer")

    chat_history, user_memory, env_context = await asyncio.gather(
        _load_chat_history(thread_id),
        load_user_memory(user_id),
        _build_env_context(user_id, thread_id),
    )

    emotional_task = asyncio.create_task(
        build_emotional_context(
            env_context=env_context,
            user_nickname="",
            chat_history=chat_history or None,
        )
    )

    await emitter.step_finished("initializer")

    return {
        **state,
        "chat_history": chat_history,
        "user_memory": user_memory,
        "emotional_context": None,
        "_emotional_task": emotional_task,
    }


async def _load_chat_history(thread_id: str) -> list:
    """Load chat history from MongoDB by thread_id."""
    if not thread_id:
        return []
    try:
        messages = await MessageCRUD.list_by_thread(thread_id)
        return [{"role": m.role, "content": m.content} for m in messages]
    except Exception as e:
        logger.warning(f"[Initializer] Failed to load chat history: {e}")
        return []


async def _build_env_context(user_id: str, thread_id: str) -> dict:
    """Compute environment context from DB and system clock."""
    now = datetime.now()

    env = {
        "currentHour": now.hour,
        "dayOfWeek": now.weekday(),
        "isWeekend": now.weekday() >= 5,
        "sessionCount": 1,
        "daysSinceLastVisit": 0,
        "messageCountInSession": 0,
        "isFirstMessageToday": True,
        "behavior": None,
    }

    if not user_id:
        return env

    try:
        threads = await ThreadCRUD.list_by_user(user_id, limit=2)

        if threads:
            current = next((t for t in threads if t.id == thread_id), None)
            if current:
                env["messageCountInSession"] = current.message_count

            latest = threads[0]
            if latest.updated_at:
                delta = now - latest.updated_at
                env["daysSinceLastVisit"] = delta.days

            today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
            today_threads = [
                t for t in threads if t.updated_at and t.updated_at >= today_start
            ]
            env["sessionCount"] = max(len(today_threads), 1)

        if thread_id:
            messages = await MessageCRUD.list_by_thread(thread_id, limit=20)
            user_msgs = [m for m in messages if m.role == "user"]

            today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
            today_msgs = [m for m in user_msgs if m.created_at >= today_start]
            env["isFirstMessageToday"] = len(today_msgs) == 0

            if user_msgs:
                lengths = [len(m.content) for m in user_msgs[-10:]]
                avg_len = sum(lengths) // len(lengths) if lengths else 0

                short_streak = 0
                for m in reversed(user_msgs):
                    if len(m.content) < 15:
                        short_streak += 1
                    else:
                        break

                interval_sec = 0
                if len(messages) >= 2:
                    delta = messages[-1].created_at - messages[-2].created_at
                    interval_sec = int(delta.total_seconds())

                env["behavior"] = {
                    "avgMessageLength": avg_len,
                    "shortMessageStreak": short_streak,
                    "lastMessageIntervalSec": abs(interval_sec),
                }

    except Exception as e:
        logger.warning(f"[Initializer] Failed to build env context: {e}")

    return env
