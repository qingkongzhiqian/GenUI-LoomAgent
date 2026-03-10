"""
Memory extractor — extracts user facts and preferences from conversations.

Runs asynchronously using the fast model, does not block the main response flow.
Extracted results are persisted to the MongoDB user_memories collection.
"""

import json
import logging
from typing import Optional

from ..llm import acompletion
from ..prompts.memory_prompt import EXTRACTION_PROMPT

logger = logging.getLogger(__name__)


async def extract_memories_from_conversation(
    chat_history: list[dict],
    user_input: str,
) -> list[dict]:
    """Extract user memories from a conversation.

    Returns:
        List of memory dicts with category, content, confidence, source.
    """
    if not user_input or len(user_input) < 5:
        return []

    conversation = ""
    for msg in chat_history[-6:]:
        role = "用户" if msg.get("role") == "user" else "AI"
        conversation += f"{role}: {msg.get('content', '')}\n"
    conversation += f"用户: {user_input}\n"

    try:
        raw = await acompletion(
            [
                {"role": "system", "content": EXTRACTION_PROMPT},
                {"role": "user", "content": conversation},
            ],
            fast=True,
            temperature=0.1,
            response_format={"type": "json_object"},
        )

        result = json.loads(raw)
        memories = result.get("memories", [])

        valid = []
        for m in memories:
            if (
                isinstance(m, dict)
                and m.get("category")
                and m.get("content")
                and m.get("confidence", 0) >= 0.6
            ):
                valid.append(m)

        if valid:
            logger.info(f"[Memory] Extracted {len(valid)} memories")

        return valid

    except Exception as e:
        logger.debug(f"[Memory] Extraction failed: {e}")
        return []
