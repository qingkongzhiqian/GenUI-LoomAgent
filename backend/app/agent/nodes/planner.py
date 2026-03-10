"""
Planner node — decomposes user requests into a dependency-aware execution plan.

Simple queries  → single-step plan (no extra latency)
Complex queries → multi-step plan (ordered by dependencies)
Insufficient info → return a clarification question
"""

import asyncio
import json
import logging
import uuid
from datetime import datetime, timezone

from ..llm import acompletion
from ..state import AgentState, PlanStep
from ..events import build_emitter
from ..prompts.planner_prompt import build_planner_prompt
from ..services.registry import service_registry

logger = logging.getLogger(__name__)


async def planner_node(state: AgentState) -> AgentState:
    emitter = build_emitter(state)
    await emitter.step_started("planner")

    selected = state.get("selected_services")

    services_desc = service_registry.get_services_for_llm(selected)

    user_memory = state.get("user_memory") or []
    current_date = datetime.now(timezone.utc).strftime("%Y-%m-%d %A %H:%M UTC")
    system_prompt = build_planner_prompt(
        services_desc, user_memory or None, current_date=current_date
    )

    messages = [{"role": "system", "content": system_prompt}]
    for msg in state.get("chat_history", [])[-6:]:
        messages.append(msg)
    messages.append({"role": "user", "content": state["user_input"]})

    try:
        raw = await acompletion(
            messages,
            temperature=0.1,
            response_format={"type": "json_object"},
        )

        result = json.loads(raw)
        logger.info(f"[Planner] result: {result}")
    except Exception as e:
        logger.error(f"[Planner] LLM error: {e}")
        raise

    # Resolve the emotional context task that has been running in parallel
    # with this planner LLM call (fired by initializer_node).
    emotional_ctx = None
    emotional_task: asyncio.Task | None = state.get("_emotional_task")
    if emotional_task is not None:
        try:
            emotional_ctx = await emotional_task
        except Exception as e:
            logger.warning(f"[Planner] Emotional task failed: {e}")      

    if result.get("needs_clarification"):
        question = result.get("clarification_question", "Could you provide more details?")
        await emitter.custom("genui:clarify", {"question": question})
        await emitter.step_finished("planner")

        return {
            **state,
            "emotional_context": emotional_ctx or None,
            "needs_clarification": True,
            "clarification_question": question,
            "execution_plan": [],
            "next_node": "synthesizer",
        }

    raw_plan = result.get("plan", [])
    if not raw_plan:
        raw_plan = [{"step_id": 1, "action": "chat", "depends_on": [], "reason": "Direct answer"}]

    plan: list[PlanStep] = []
    for step in raw_plan:
        plan.append(PlanStep(
            step_id=step.get("step_id", len(plan) + 1),
            action=step.get("action", "chat"),
            service_id=step.get("service_id"),
            parameters=step.get("parameters"),
            depends_on=step.get("depends_on", []),
            reason=step.get("reason", ""),
            status="pending",
            result=None,
            component=None,
        ))

    _validate_plan(plan)

    plan_msg_id = f"plan_{uuid.uuid4().hex[:8]}"
    serialized_steps = [
        {
            "step_id": s["step_id"],
            "action": s["action"],
            "service_id": s.get("service_id"),
            "reason": s["reason"],
            "depends_on": s["depends_on"],
            "status": "pending",
        }
        for s in plan
    ]
    await emitter.activity_snapshot(plan_msg_id, "EXECUTION_PLAN", {"steps": serialized_steps})

    logger.info(
        f"[Planner] Generated {len(plan)} steps: "
        + ", ".join(f"{s['step_id']}({s['action']})" for s in plan)
    )

    await emitter.step_finished("planner")

    return {
        **state,
        "emotional_context": emotional_ctx or None,
        "execution_plan": plan,
        "current_step_index": 0,
        "needs_clarification": False,
        "clarification_question": None,
        "next_node": "executor",
        "_plan_message_id": plan_msg_id,
    }


def _validate_plan(plan: list[PlanStep]) -> None:
    """Validate and fix plan references."""
    valid_ids = {s["step_id"] for s in plan}
    for step in plan:
        step["depends_on"] = [d for d in step["depends_on"] if d in valid_ids]

        if step["action"] == "call_service" and step.get("service_id"):
            if service_registry.get(step["service_id"]) is None:
                logger.warning(
                    f"[Planner] Step {step['step_id']}: unknown service "
                    f"'{step['service_id']}', converting to chat"
                )
                step["action"] = "chat"
                step["service_id"] = None
