"""User memory data models.

Stores user preferences, facts, habits, emotions, and pending tasks
extracted from conversations.

MongoDB collection: user_memories
Index: user_id + category + is_active
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class UserMemory(BaseModel):
    id: str = ""
    user_id: str
    category: str       # preference | fact | habit | emotion | pending_task
    content: str        # Natural language description
    source_thread_id: str = ""
    confidence: float = 0.8
    created_at: datetime = Field(default_factory=datetime.now)
    last_referenced_at: datetime = Field(default_factory=datetime.now)
    is_active: bool = True


class MemoryCreate(BaseModel):
    user_id: str
    category: str
    content: str
    source_thread_id: str = ""
    confidence: float = 0.8


MEMORY_CATEGORIES = {
    "preference": "User preferences (brands, styles, price range, etc.)",
    "fact": "User facts (workplace, family, etc.)",
    "habit": "User habits (usage patterns, interaction styles, etc.)",
    "emotion": "Emotional state (recent mood, stress sources, etc.)",
    "pending_task": "Pending tasks (undecided purchases, outstanding items, etc.)",
}

MAX_ACTIVE_MEMORIES = 100
MEMORY_DECAY_DAYS = 30
