"""Message CRUD operations."""
from datetime import datetime
from typing import List, Optional
from bson import ObjectId
from ..database import get_db
from ..models.message import MessageModel, MessageCreate


def _doc_to_message(doc: dict) -> MessageModel:
    """Convert a MongoDB document to MessageModel (backward-compatible)."""
    doc["id"] = str(doc.pop("_id"))
    if "components" not in doc and doc.get("component"):
        doc["components"] = [doc["component"]]
    if "intents" not in doc and doc.get("intent"):
        doc["intents"] = [doc["intent"]]
    if "is_multi_intent" not in doc:
        doc["is_multi_intent"] = False
    return MessageModel(**doc)


class MessageCRUD:
    @staticmethod
    async def list_by_thread(thread_id: str, limit: int = 100) -> List[MessageModel]:
        """List all messages in a thread, ordered chronologically."""
        db = get_db()
        cursor = db.messages.find(
            {"thread_id": thread_id}
        ).sort("created_at", 1).limit(limit)

        messages = []
        async for doc in cursor:
            messages.append(_doc_to_message(doc))
        return messages

    @staticmethod
    async def create(data: MessageCreate) -> MessageModel:
        """Create a single message."""
        db = get_db()
        msg = MessageModel(
            thread_id=data.thread_id,
            user_id=data.user_id,
            role=data.role,
            content=data.content,
            component=data.component,
            components=data.components,
            intent=data.intent,
            intents=data.intents,
            sub_tasks=data.sub_tasks,
            is_multi_intent=data.is_multi_intent,
            action=data.action,
            created_at=datetime.now(),
        )
        doc = msg.model_dump(exclude={"id"})
        result = await db.messages.insert_one(doc)
        msg.id = str(result.inserted_id)
        return msg

    @staticmethod
    async def save_pair(
        thread_id: str,
        user_id: str,
        user_content: str,
        assistant_content: str,
        component: dict | None = None,
        components: list | None = None,
        action: dict | None = None,
        intent: str | None = None,
        intents: list | None = None,
        sub_tasks: list | None = None,
        is_multi_intent: bool = False,
    ):
        """Save a user message + assistant reply pair."""
        db = get_db()
        now = datetime.now()
        docs = [
            {
                "thread_id": thread_id,
                "user_id": user_id,
                "role": "user",
                "content": user_content,
                "action": action,
                "component": None,
                "components": None,
                "intent": None,
                "intents": None,
                "sub_tasks": None,
                "is_multi_intent": False,
                "created_at": now,
            },
            {
                "thread_id": thread_id,
                "user_id": user_id,
                "role": "assistant",
                "content": assistant_content,
                "component": component,
                "components": components,
                "intent": intent,
                "intents": intents,
                "sub_tasks": sub_tasks,
                "is_multi_intent": is_multi_intent,
                "action": None,
                "created_at": now,
            },
        ]
        await db.messages.insert_many(docs)
