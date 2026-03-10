"""
Executor node — runs plan steps respecting dependency order.

- Steps with no dependencies execute in parallel
- Steps with dependencies wait for predecessors to complete
- Each completed step emits AG-UI ToolCall + Step events
- Chat steps are marked done immediately; text generation is deferred to synthesizer
"""

import asyncio
import json
import logging
import uuid
from typing import Optional

from ..state import AgentState, PlanStep
from ..events import build_emitter, AGUIEmitter
from ..services.executor import ServiceExecutor

logger = logging.getLogger(__name__)


async def executor_node(state: AgentState) -> AgentState:
    plan = state.get("execution_plan") or []
    if not plan:
        return {**state, "next_node": "synthesizer"}

    selected = state.get("selected_services")
    if selected is not None:
        allowed = set(selected)
        for step in plan:
            if step["action"] == "call_service" and step["status"] == "pending":
                sid = step.get("service_id", "")
                if sid not in allowed:
                    logger.info(f"[Executor] Skipping step {step['step_id']} ({sid}): not in selected_services")
                    step["status"] = "skipped"

    emitter = build_emitter(state)
    plan_msg_id = state.get("_plan_message_id", "")

    executable = _get_executable_steps(plan)
    if not executable:
        return {**state, "next_node": "synthesizer"}

    async def _run_step(step: PlanStep) -> PlanStep:
        step_key = f"step_{step['step_id']}"
        step_label = step.get("reason") or step_key
        step["status"] = "running"

        await emitter.step_started(step_label)

        if plan_msg_id:
            step_idx = next(
                (i for i, s in enumerate(plan) if s["step_id"] == step["step_id"]),
                None,
            )
            if step_idx is not None:
                await emitter.activity_delta(plan_msg_id, "EXECUTION_PLAN", [
                    {"op": "replace", "path": f"/steps/{step_idx}/status", "value": "running"},
                ])

        try:
            if step["action"] == "call_service":
                await _execute_service_step(step, plan, emitter)
            elif step["action"] in ("chat", "synthesize"):
                step["status"] = "done"
                await emitter.step_finished(step_label)
                return step

            step["status"] = "done"
        except Exception as e:
            logger.error(f"[Executor] Step {step['step_id']} failed: {e}")
            step["status"] = "error"
            step["result"] = {"error": str(e)}

        if plan_msg_id:
            step_idx = next(
                (i for i, s in enumerate(plan) if s["step_id"] == step["step_id"]),
                None,
            )
            if step_idx is not None:
                await emitter.activity_delta(plan_msg_id, "EXECUTION_PLAN", [
                    {"op": "replace", "path": f"/steps/{step_idx}/status", "value": step["status"]},
                ])

        await emitter.step_finished(step_label)
        return step

    await asyncio.gather(*[_run_step(s) for s in executable])

    updated_idx = state.get("current_step_index", 0) + 1

    return {
        **state,
        "execution_plan": plan,
        "current_step_index": updated_idx,
        "next_node": "evaluator",
    }


def _get_executable_steps(plan: list[PlanStep]) -> list[PlanStep]:
    """Find steps whose dependencies are all met and that are still pending."""
    done_ids = {s["step_id"] for s in plan if s["status"] in ("done", "skipped", "error")}
    executable = []
    for step in plan:
        if step["status"] != "pending":
            continue
        if step["action"] == "synthesize":
            continue
        deps_met = all(d in done_ids for d in step.get("depends_on", []))
        if deps_met:
            executable.append(step)
    return executable


async def _execute_service_step(
    step: PlanStep,
    plan: list[PlanStep],
    emitter: AGUIEmitter,
) -> None:
    """Execute a call_service step with AG-UI ToolCall events."""
    service_id = step.get("service_id")
    parameters = step.get("parameters") or {}

    if not service_id:
        step["status"] = "error"
        step["result"] = {"error": "No service_id specified"}
        return

    dep_context = _gather_dependency_context(step, plan)
    if dep_context:
        parameters = {**parameters, "_context": dep_context}

    tc_id = f"tc_{uuid.uuid4().hex[:8]}"
    await emitter.tool_call_start(tc_id, service_id)
    await emitter.tool_call_args(
        tc_id,
        json.dumps(parameters, ensure_ascii=False, default=str),
    )
    await emitter.tool_call_end(tc_id)

    executor = ServiceExecutor()
    results = await executor.call_services([(service_id, parameters)])

    if results:
        r = results[0]
        step["result"] = {
            "service_id": r.get("service_id"),
            "success": r.get("success", False),
            "data": r.get("data"),
            "error": r.get("error"),
        }

        result_content = json.dumps(
            r.get("data") or {"error": r.get("error")},
            ensure_ascii=False,
            default=str,
        )
        if len(result_content) > 4000:
            result_content = result_content[:4000] + "..."
        await emitter.tool_call_result(tc_id, result_content)

        if r.get("success"):
            logger.info(f"[Executor] Step {step['step_id']} ({service_id}): SUCCESS")
        else:
            logger.warning(
                f"[Executor] Step {step['step_id']} ({service_id}): "
                f"FAILED - {r.get('error')}"
            )
    else:
        step["result"] = {"error": "No results returned"}
        step["status"] = "error"
        await emitter.tool_call_result(tc_id, json.dumps({"error": "No results returned"}))


def _gather_dependency_context(step: PlanStep, plan: list[PlanStep]) -> str:
    """Collect results from dependency steps as context string."""
    dep_ids = step.get("depends_on", [])
    if not dep_ids:
        return ""

    parts = []
    for dep_id in dep_ids:
        dep_step = next((s for s in plan if s["step_id"] == dep_id), None)
        if dep_step and dep_step.get("result"):
            result = dep_step["result"]
            if result.get("data"):
                data_str = json.dumps(
                    result["data"], ensure_ascii=False, default=str
                )
                if len(data_str) > 2000:
                    data_str = data_str[:2000] + "..."
                parts.append(
                    f"[Step {dep_id} ({dep_step.get('reason', '')})]\n{data_str}"
                )
    return "\n\n".join(parts)
