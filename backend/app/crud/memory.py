"""User memory CRUD operations.

MongoDB collection: user_memories
"""

import logging
from datetime import datetime, timedelta
from typing import List, Optional
from bson import ObjectId
from ..database import get_db
from ..models.memory import (
    UserMemory,
    MemoryCreate,
    MAX_ACTIVE_MEMORIES,
    MEMORY_DECAY_DAYS,
)

logger = logging.getLogger(__name__)


def _doc_to_memory(doc: dict) -> UserMemory:
    """Convert a MongoDB document to UserMemory."""
    doc["id"] = str(doc.pop("_id"))
    return UserMemory(**doc)


class MemoryCRUD:

    @staticmethod
    async def ensure_indexes():
        """Create indexes (called once on app startup)."""
        db = get_db()
        await db.user_memories.create_index(
            [("user_id", 1), ("is_active", 1), ("category", 1)]
        )
        await db.user_memories.create_index(
            [("user_id", 1), ("last_referenced_at", -1)]
        )

    @staticmethod
    async def create(data: MemoryCreate) -> UserMemory:
        """Create a single memory entry."""
        db = get_db()
        now = datetime.now()
        memory = UserMemory(
            user_id=data.user_id,
            category=data.category,
            content=data.content,
            source_thread_id=data.source_thread_id,
            confidence=data.confidence,
            created_at=now,
            last_referenced_at=now,
            is_active=True,
        )
        doc = memory.model_dump(exclude={"id"})
        result = await db.user_memories.insert_one(doc)
        memory.id = str(result.inserted_id)
        return memory

    @staticmethod
    async def create_many(memories: List[MemoryCreate]) -> int:
        """Batch-create memory entries."""
        if not memories:
            return 0
        db = get_db()
        now = datetime.now()
        docs = []
        for m in memories:
            docs.append({
                "user_id": m.user_id,
                "category": m.category,
                "content": m.content,
                "source_thread_id": m.source_thread_id,
                "confidence": m.confidence,
                "created_at": now,
                "last_referenced_at": now,
                "is_active": True,
            })
        result = await db.user_memories.insert_many(docs)
        return len(result.inserted_ids)

    @staticmethod
    async def list_active(
        user_id: str,
        category: Optional[str] = None,
        limit: int = 50,
    ) -> List[UserMemory]:
        """List active memories for a user, ordered by most recently referenced."""
        db = get_db()
        query: dict = {"user_id": user_id, "is_active": True}
        if category:
            query["category"] = category

        cursor = db.user_memories.find(query).sort(
            "last_referenced_at", -1
        ).limit(limit)

        memories = []
        async for doc in cursor:
            memories.append(_doc_to_memory(doc))
        return memories

    @staticmethod
    async def list_by_categories(
        user_id: str,
        categories: List[str],
        limit_per_category: int = 5,
    ) -> List[UserMemory]:
        """Fetch memories grouped by category (top N per category)."""
        all_memories = []
        for cat in categories:
            memories = await MemoryCRUD.list_active(
                user_id, category=cat, limit=limit_per_category
            )
            all_memories.extend(memories)
        return all_memories

    @staticmethod
    async def touch(memory_id: str):
        """Update the last-referenced timestamp."""
        db = get_db()
        await db.user_memories.update_one(
            {"_id": ObjectId(memory_id)},
            {"$set": {"last_referenced_at": datetime.now()}},
        )

    @staticmethod
    async def deactivate(memory_id: str):
        """Deactivate a single memory."""
        db = get_db()
        await db.user_memories.update_one(
            {"_id": ObjectId(memory_id)},
            {"$set": {"is_active": False}},
        )

    @staticmethod
    async def deactivate_by_content(user_id: str, content_fragment: str):
        """Deactivate memories matching a content fragment (used to override stale data)."""
        db = get_db()
        await db.user_memories.update_many(
            {
                "user_id": user_id,
                "is_active": True,
                "content": {"$regex": content_fragment, "$options": "i"},
            },
            {"$set": {"is_active": False}},
        )

    @staticmethod
    async def count_active(user_id: str) -> int:
        """Count active memories for a user."""
        db = get_db()
        return await db.user_memories.count_documents(
            {"user_id": user_id, "is_active": True}
        )

    @staticmethod
    async def enforce_limit(user_id: str):
        """Enforce the per-user memory cap by evicting low-confidence, stale entries."""
        count = await MemoryCRUD.count_active(user_id)
        if count <= MAX_ACTIVE_MEMORIES:
            return

        excess = count - MAX_ACTIVE_MEMORIES
        db = get_db()

        cursor = db.user_memories.find(
            {"user_id": user_id, "is_active": True}
        ).sort(
            [("confidence", 1), ("last_referenced_at", 1)]
        ).limit(excess)

        ids_to_deactivate = []
        async for doc in cursor:
            ids_to_deactivate.append(doc["_id"])

        if ids_to_deactivate:
            await db.user_memories.update_many(
                {"_id": {"$in": ids_to_deactivate}},
                {"$set": {"is_active": False}},
            )
            logger.info(
                f"[Memory] Deactivated {len(ids_to_deactivate)} memories for user {user_id} (over limit)"
            )

    @staticmethod
    async def decay_old_memories(user_id: str):
        """Decay memories that haven't been referenced within MEMORY_DECAY_DAYS.

        Reduces confidence by 0.1; deactivates entries that drop below 0.1.
        """
        db = get_db()
        threshold = datetime.now() - timedelta(days=MEMORY_DECAY_DAYS)

        await db.user_memories.update_many(
            {
                "user_id": user_id,
                "is_active": True,
                "last_referenced_at": {"$lt": threshold},
            },
            {"$inc": {"confidence": -0.1}},
        )

        await db.user_memories.update_many(
            {
                "user_id": user_id,
                "is_active": True,
                "confidence": {"$lt": 0.1},
            },
            {"$set": {"is_active": False}},
        )

    @staticmethod
    async def search_by_content(
        user_id: str,
        query: str,
        limit: int = 5,
    ) -> List[UserMemory]:
        """Simple keyword search over memory content using MongoDB regex."""
        db = get_db()
        keywords = [w.strip() for w in query.split() if len(w.strip()) >= 2]
        if not keywords:
            keywords = [query.strip()]

        or_conditions = [
            {"content": {"$regex": kw, "$options": "i"}}
            for kw in keywords[:5]
        ]

        cursor = db.user_memories.find(
            {
                "user_id": user_id,
                "is_active": True,
                "$or": or_conditions,
            }
        ).sort("confidence", -1).limit(limit)

        memories = []
        async for doc in cursor:
            memories.append(_doc_to_memory(doc))
        return memories
