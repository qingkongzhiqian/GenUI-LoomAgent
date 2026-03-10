"""
AG-UI Protocol event emitter.

Wraps the official ag-ui-protocol SDK to provide a convenient async interface
for emitting AG-UI events through an asyncio.Queue.  Each node in the
LangGraph workflow uses an AGUIEmitter instance instead of pushing raw dicts.
"""

import asyncio
import json
import uuid
from typing import Any, Optional

from ag_ui.core import (
    EventType,
    RunStartedEvent,
    RunFinishedEvent,
    RunErrorEvent,
    StepStartedEvent,
    StepFinishedEvent,
    TextMessageChunkEvent,
    ToolCallStartEvent,
    ToolCallArgsEvent,
    ToolCallEndEvent,
    ToolCallResultEvent,
    ActivitySnapshotEvent,
    ActivityDeltaEvent,
    CustomEvent,
)
from ag_ui.encoder import EventEncoder


class AGUIEmitter:
    """Type-safe wrapper around event_queue for emitting AG-UI events."""

    def __init__(
        self,
        queue: Optional[asyncio.Queue],
        thread_id: str,
        run_id: str,
    ):
        self.queue = queue
        self.thread_id = thread_id
        self.run_id = run_id
        self._encoder = EventEncoder()

    async def _emit(self, event) -> None:
        if self.queue is not None:
            encoded = self._encoder.encode(event)
            await self.queue.put(encoded)

    # ── Lifecycle ──────────────────────────────────────────────

    async def run_started(self) -> None:
        await self._emit(RunStartedEvent(
            type=EventType.RUN_STARTED,
            thread_id=self.thread_id,
            run_id=self.run_id,
        ))

    async def run_finished(self, result: Any = None) -> None:
        await self._emit(RunFinishedEvent(
            type=EventType.RUN_FINISHED,
            thread_id=self.thread_id,
            run_id=self.run_id,
            result=result,
        ))

    async def run_error(self, message: str, code: Optional[str] = None) -> None:
        await self._emit(RunErrorEvent(
            type=EventType.RUN_ERROR,
            message=message,
            code=code,
        ))

    # ── Steps ──────────────────────────────────────────────────

    async def step_started(self, step_name: str) -> None:
        await self._emit(StepStartedEvent(
            type=EventType.STEP_STARTED,
            step_name=step_name,
        ))

    async def step_finished(self, step_name: str) -> None:
        await self._emit(StepFinishedEvent(
            type=EventType.STEP_FINISHED,
            step_name=step_name,
        ))

    # ── Text Messages ──────────────────────────────────────────

    async def text_chunk(
        self,
        message_id: str,
        delta: str,
        role: Optional[str] = None,
    ) -> None:
        if not delta:
            return
        await self._emit(TextMessageChunkEvent(
            type=EventType.TEXT_MESSAGE_CHUNK,
            message_id=message_id,
            delta=delta,
            role=role,
        ))

    async def stream_text(
        self,
        text: str,
        message_id: Optional[str] = None,
        chunk_size: int = 4,
    ) -> str:
        """Stream text as a series of TextMessageChunkEvents.

        Returns the message_id used (auto-generated if not provided).
        """
        if not text:
            return message_id or ""
        mid = message_id or str(uuid.uuid4())
        for i in range(0, len(text), chunk_size):
            await self.text_chunk(mid, text[i : i + chunk_size])
            await asyncio.sleep(0.018)
        return mid

    # ── Tool Calls ─────────────────────────────────────────────

    async def tool_call_start(
        self,
        tool_call_id: str,
        tool_call_name: str,
        parent_message_id: Optional[str] = None,
    ) -> None:
        await self._emit(ToolCallStartEvent(
            type=EventType.TOOL_CALL_START,
            tool_call_id=tool_call_id,
            tool_call_name=tool_call_name,
            parent_message_id=parent_message_id,
        ))

    async def tool_call_args(self, tool_call_id: str, delta: str) -> None:
        await self._emit(ToolCallArgsEvent(
            type=EventType.TOOL_CALL_ARGS,
            tool_call_id=tool_call_id,
            delta=delta,
        ))

    async def tool_call_end(self, tool_call_id: str) -> None:
        await self._emit(ToolCallEndEvent(
            type=EventType.TOOL_CALL_END,
            tool_call_id=tool_call_id,
        ))

    async def tool_call_result(
        self,
        tool_call_id: str,
        content: str,
        message_id: Optional[str] = None,
    ) -> None:
        await self._emit(ToolCallResultEvent(
            type=EventType.TOOL_CALL_RESULT,
            tool_call_id=tool_call_id,
            content=content,
            message_id=message_id or str(uuid.uuid4()),
            role="tool",
        ))

    # ── Activity (execution plan, etc.) ────────────────────────

    async def activity_snapshot(
        self,
        message_id: str,
        activity_type: str,
        content: Any,
    ) -> None:
        await self._emit(ActivitySnapshotEvent(
            type=EventType.ACTIVITY_SNAPSHOT,
            message_id=message_id,
            activity_type=activity_type,
            content=content,
        ))

    async def activity_delta(
        self,
        message_id: str,
        activity_type: str,
        patch: list,
    ) -> None:
        await self._emit(ActivityDeltaEvent(
            type=EventType.ACTIVITY_DELTA,
            message_id=message_id,
            activity_type=activity_type,
            patch=patch,
        ))

    # ── Custom (GenUI components, narrative, etc.) ─────────────

    async def custom(self, name: str, value: Any) -> None:
        await self._emit(CustomEvent(
            type=EventType.CUSTOM,
            name=name,
            value=value,
        ))


def build_emitter(state: dict) -> AGUIEmitter:
    """Convenience: create an AGUIEmitter from AgentState fields."""
    return AGUIEmitter(
        queue=state.get("event_queue"),
        thread_id=state.get("thread_id", ""),
        run_id=state.get("run_id", ""),
    )
