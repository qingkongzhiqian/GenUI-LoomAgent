"""
Evaluator — conditional edge function that decides whether to continue
executing or proceed to the synthesizer.

Checks:
- All steps done → synthesizer
- More executable steps remain → executor (loop)
- Max iteration limit reached → synthesizer (force end)
"""

import logging
from ..state import AgentState

logger = logging.getLogger(__name__)

MAX_ITERATIONS = 5


def should_continue(state: AgentState) -> str:
    plan = state.get("execution_plan") or []
    if not plan:
        return "synthesizer"

    pending = [
        s for s in plan
        if s["status"] == "pending" and s["action"] != "synthesize"
    ]

    done_ids = {
        s["step_id"] for s in plan
        if s["status"] in ("done", "skipped", "error")
    }
    executable = []
    for s in pending:
        deps_met = all(d in done_ids for d in s.get("depends_on", []))
        if deps_met:
            executable.append(s)

    current_idx = state.get("current_step_index", 0)
    max_steps = state.get("max_steps", MAX_ITERATIONS)

    if not executable or current_idx >= max_steps:
        if current_idx >= max_steps:
            logger.warning(
                f"[Evaluator] Hit max iterations ({max_steps}), "
                f"forcing synthesizer"
            )
        return "synthesizer"

    logger.info(
        f"[Evaluator] {len(executable)} steps executable, "
        f"iteration {current_idx}/{max_steps}"
    )
    return "executor"
