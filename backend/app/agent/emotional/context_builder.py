"""
LLM-based emotional context analyzer.

Uses a lightweight LLM call to analyze user emotional state from
environment signals + recent message content, replacing the old
hardcoded rule engine.

Graceful degradation: if the LLM call fails or times out, returns
an empty string so the main agent proceeds normally.
"""

import logging
from typing import Optional

from ..llm import acompletion
from ..prompts import EMOTIONAL_ANALYSIS_PROMPT

logger = logging.getLogger(__name__)


def _format_env_signals(env_context: Optional[dict], user_nickname: str) -> str:
    if not env_context:
        return "No environment signals"

    name = user_nickname or "User"
    parts = [f"User nickname: {name}"]

    mapping = {
        "currentHour": ("Current hour", lambda v: f"{v}:00"),
        "isWeekend": ("Is weekend", lambda v: "Yes" if v else "No"),
        "sessionCount": ("Sessions today", str),
        "daysSinceLastVisit": ("Days since last visit", str),
        "messageCountInSession": ("Messages in session", str),
        "isFirstMessageToday": ("First message today", lambda v: "Yes" if v else "No"),
    }

    for key, (label, fmt) in mapping.items():
        val = env_context.get(key)
        if val is not None:
            parts.append(f"{label}: {fmt(val)}")

    behavior = env_context.get("behavior")
    if behavior:
        bmap = {
            "shortMessageStreak": ("Consecutive short messages", str),
            "avgMessageLength": ("Avg message length", lambda v: f"{v} chars"),
            "lastMessageIntervalSec": ("Interval since last message", lambda v: f"{v}s"),
        }
        for key, (label, fmt) in bmap.items():
            val = behavior.get(key)
            if val:
                parts.append(f"{label}: {fmt(val)}")

    return "\n".join(parts)


def _format_recent_messages(chat_history: Optional[list], limit: int = 6) -> str:
    if not chat_history:
        return "No conversation history (first message)"

    recent = chat_history[-limit:]
    lines = []
    for msg in recent:
        role = "User" if msg.get("role") == "user" else "AI"
        content = msg.get("content", "")
        if len(content) > 150:
            content = content[:150] + "..."
        lines.append(f"{role}: {content}")
    return "\n".join(lines)


async def build_emotional_context(
    env_context: Optional[dict] = None,
    user_nickname: str = "",
    chat_history: Optional[list] = None,
) -> str:
    """Use LLM to analyze user emotional state from signals + recent messages.

    Args:
        env_context: Environment signal dict from frontend.
        user_nickname: User display name.
        chat_history: Recent chat messages for tone/content analysis.

    Returns:
        Natural language context string for system prompt injection.
        Empty string if nothing meaningful to say or on failure.
    """
    if not env_context and not chat_history:
        return ""

    prompt = EMOTIONAL_ANALYSIS_PROMPT.format(
        env_signals=_format_env_signals(env_context, user_nickname),
        recent_messages=_format_recent_messages(chat_history),
    )

    try:
        result = await acompletion(
            [{"role": "user", "content": prompt}],
            fast=True,
            temperature=0.3,
            timeout=10,
        )
        result = result.strip()
        if not result or len(result) < 4:
            return ""
        return result
    except Exception as e:
        logger.warning("[EmotionalContext] LLM analysis failed: %s", e)
        return ""
