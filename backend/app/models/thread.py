"""Thread data models."""
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class ThreadModel(BaseModel):
    id: str = ""
    user_id: str = ""
    title: str = "New Chat"
    selected_services: List[str] = []
    message_count: int = 0
    last_message_preview: str = ""
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)


class ThreadCreate(BaseModel):
    title: Optional[str] = "New Chat"
    selected_services: Optional[List[str]] = None
