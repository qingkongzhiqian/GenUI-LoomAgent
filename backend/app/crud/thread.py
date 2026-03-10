"""Thread CRUD operations."""
import uuid
from datetime import datetime
from typing import List, Optional
from bson import ObjectId
from ..database import get_db
from ..models.thread import ThreadModel, ThreadCreate


def _doc_to_thread(doc: dict) -> ThreadModel:
    """Convert a MongoDB document to ThreadModel."""
    doc.pop("_id", None)
    if "user_id" in doc and isinstance(doc["user_id"], ObjectId):
        doc["user_id"] = str(doc["user_id"])
    return ThreadModel(**doc)


class ThreadCRUD:
    @staticmethod
    async def list_by_user(user_id: str, limit: int = 50) -> List[ThreadModel]:
        """List all threads for a user, ordered by most recently updated."""
        db = get_db()
        cursor = db.threads.find(
            {"user_id": user_id}
        ).sort("updated_at", -1).limit(limit)

        threads = []
        async for doc in cursor:
            threads.append(_doc_to_thread(doc))
        return threads

    @staticmethod
    async def get(thread_id: str, user_id: str) -> Optional[ThreadModel]:
        """Get a specific thread (scoped to user)."""
        db = get_db()
        doc = await db.threads.find_one({"id": thread_id, "user_id": user_id})
        if doc:
            return _doc_to_thread(doc)
        return None

    @staticmethod
    async def create(user_id: str, data: ThreadCreate) -> ThreadModel:
        """Create a new thread."""
        db = get_db()
        now = datetime.now()
        thread = ThreadModel(
            id=f"thread_{uuid.uuid4().hex[:12]}",
            user_id=user_id,
            title=data.title or "新对话",
            selected_services=data.selected_services or [],
            created_at=now,
            updated_at=now,
        )
        doc = thread.model_dump()
        doc.pop("_id", None)
        await db.threads.insert_one(doc)
        return thread

    @staticmethod
    async def update_on_message(thread_id: str, preview: str, title: Optional[str] = None):
        """Update thread metadata after a new message."""
        db = get_db()
        update: dict = {
            "updated_at": datetime.now(),
            "last_message_preview": preview[:50],
        }
        if title:
            update["title"] = title
        await db.threads.update_one(
            {"id": thread_id},
            {"$set": update, "$inc": {"message_count": 1}},
        )

    @staticmethod
    async def delete(thread_id: str, user_id: str) -> bool:
        """Delete a thread and all its messages."""
        db = get_db()
        result = await db.threads.delete_one({"id": thread_id, "user_id": user_id})
        if result.deleted_count > 0:
            await db.messages.delete_many({"thread_id": thread_id})
            return True
        return False

    @staticmethod
    async def ensure_thread(thread_id: Optional[str], user_id: str) -> str:
        """Ensure a thread exists; create one if not. Returns thread_id."""
        if thread_id:
            existing = await ThreadCRUD.get(thread_id, user_id)
            if existing:
                return thread_id
        thread = await ThreadCRUD.create(user_id, ThreadCreate())
        return thread.id
