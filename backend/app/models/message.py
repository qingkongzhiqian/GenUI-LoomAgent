"""Message data models."""
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class SubTaskRecord(BaseModel):
    """Persisted sub-task record."""
    task_id: str
    query: str
    intent: str  # "chat" | "service_call"
    services_called: List[str] = []
    status: str = "done"
    has_component: bool = False


class MessageModel(BaseModel):
    id: str = ""
    thread_id: str
    user_id: str
    role: str  # "user" | "assistant"
    content: str

    component: Optional[dict] = None
    components: Optional[List[dict]] = None

    intent: Optional[str] = None
    intents: Optional[List[str]] = None

    sub_tasks: Optional[List[SubTaskRecord]] = None
    is_multi_intent: bool = False

    action: Optional[dict] = None
    created_at: datetime = Field(default_factory=datetime.now)


class MessageCreate(BaseModel):
    thread_id: str
    user_id: str
    role: str
    content: str
    component: Optional[dict] = None
    components: Optional[List[dict]] = None
    intent: Optional[str] = None
    intents: Optional[List[str]] = None
    sub_tasks: Optional[List[dict]] = None
    is_multi_intent: bool = False
    action: Optional[dict] = None
