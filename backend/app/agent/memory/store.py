"""
Memory store — MongoDB interaction layer.

Provides memory formatting (for prompt injection) and
persistence (saving extracted memories to DB).
"""

import logging
from typing import Optional

from ...crud.memory import MemoryCRUD
from ...models.memory import MemoryCreate

logger = logging.getLogger(__name__)


async def load_user_memory(
    user_id: str,
    limit: int = 20,
) -> list[dict]:
    """Load user memories from DB, formatted for injection into Agent state.

    Returns:
        List of UserFact-like dicts with key, value, confidence, source.
    """
    try:
        memories = await MemoryCRUD.list_active(user_id, limit=limit)
        facts = []
        for m in memories:
            facts.append({
                "key": m.category,
                "value": m.content,
                "confidence": m.confidence,
                "source": m.source_thread_id or "",
            })
        return facts
    except Exception as e:
        logger.debug(f"[Memory] Failed to load memories: {e}")
        return []


async def save_extracted_memories(
    user_id: str,
    memories: list[dict],
    thread_id: str = "",
) -> int:
    """Save extracted memories to DB.

    Args:
        user_id: User ID.
        memories: List of dicts from extractor (category, content, confidence, source).
        thread_id: Source thread ID.

    Returns:
        Number of memories saved.
    """
    if not memories:
        return 0

    try:
        creates = []
        for m in memories:
            content = m.get("content", "")
            category = m.get("category", "fact")
            confidence = m.get("confidence", 0.8)

            await MemoryCRUD.deactivate_by_content(
                user_id, content[:20]
            )

            creates.append(MemoryCreate(
                user_id=user_id,
                category=category,
                content=content,
                source_thread_id=thread_id,
                confidence=confidence,
            ))

        count = await MemoryCRUD.create_many(creates)
        await MemoryCRUD.enforce_limit(user_id)

        logger.info(f"[Memory] Saved {count} memories for user {user_id}")
        return count

    except Exception as e:
        logger.warning(f"[Memory] Failed to save memories: {e}")
        return 0
