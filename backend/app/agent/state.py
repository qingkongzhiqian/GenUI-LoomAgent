from typing import TypedDict, Literal, Optional, List, Any, Dict
import asyncio


class NarrativeAction(TypedDict, total=False):
    """Suggested follow-up action in the narrative flow."""
    label: str
    query: str


class NarrativeData(TypedDict, total=False):
    """Structured narrative data — blends content, components, and emotion."""
    opener: str
    insight: str
    mood: Literal["enthusiastic", "analytical", "caring", "playful", "neutral"]
    next_actions: List[NarrativeAction]


class SubTask(TypedDict):
    """A single sub-task produced by the Router."""
    task_id: str
    query: str
    intent: Literal["chat", "service_call"]
    target_services: List[str]
    extracted_info: Optional[Dict[str, Any]]

    call_plan: Optional[List[Dict[str, Any]]]
    service_results: Optional[List[Dict[str, Any]]]
    response_text: str
    response_component: Optional[Dict[str, Any]]
    response_narrative: Optional[Dict[str, Any]]
    status: Literal["pending", "running", "done", "error"]


class PlanStep(TypedDict, total=False):
    """A single step in the execution plan produced by the Planner."""
    step_id: int
    action: Literal["call_service", "synthesize", "chat"]
    service_id: Optional[str]
    parameters: Optional[Dict[str, Any]]
    depends_on: List[int]
    reason: str
    status: Literal["pending", "running", "done", "skipped", "error"]
    result: Optional[Dict[str, Any]]
    component: Optional[Dict[str, Any]]


class UserFact(TypedDict, total=False):
    """A single fact from user memory."""
    key: str
    value: str
    confidence: float
    source: str


class AgentState(TypedDict):
    # ---- Input ----
    user_input: str
    thread_id: str
    run_id: str
    user_id: str
    chat_history: List[dict]
    selected_services: Optional[List[str]]

    # ---- Emotional context ----
    emotional_context: Optional[str]
    persona_title: Optional[str]
    persona_description: Optional[str]

    # ---- Router output ----
    is_multi_intent: bool
    sub_tasks: List[SubTask]

    # ---- Execution plan (Planner output) ----
    execution_plan: Optional[List[PlanStep]]
    current_step_index: int
    max_steps: int

    # ---- User memory ----
    user_memory: Optional[List[UserFact]]

    # ---- Clarification ----
    needs_clarification: bool
    clarification_question: Optional[str]

    # ---- Event queue (SSE streaming) ----
    event_queue: Optional[asyncio.Queue]

    # ---- Background tasks (for parallel LLM calls) ----
    _emotional_task: Optional[asyncio.Task]

    # ---- Final merged output ----
    response_text: str
    response_components: Optional[List[Dict[str, Any]]]
    response_narrative: Optional[Dict[str, Any]]
    intents: Optional[List[str]]

    # ---- AG-UI activity tracking ----
    _plan_message_id: Optional[str]

    # ---- Flow control ----
    next_node: Optional[str]
