"""
Synthesizer node — the sole text-generation node.

Handles two cases:
1. Clarification needed: return the clarification question directly
2. Normal flow (chat / service calls / mixed): generate text + components via LLM

Before the final synthesis, a parallel "refine" phase processes each service
step's raw data into a concise answer fragment, so the synthesizer LLM receives
clean, pre-digested context instead of massive raw JSON.
"""

import asyncio
import json
import logging
import uuid
from typing import Optional

from ..llm import acompletion
from ..state import AgentState, PlanStep
from ..events import build_emitter
from ..prompts.synthesizer_prompt import build_prompt, SYSTEM_PROMPT
from ..prompts.refine_prompt import REFINE_SYSTEM_PROMPT

logger = logging.getLogger(__name__)

_MAX_RAW_PER_STEP = 12000


async def synthesizer_node(state: AgentState) -> AgentState:
    emitter = build_emitter(state)

    if state.get("needs_clarification"):
        return await _handle_clarification(state, emitter)

    plan = state.get("execution_plan") or []
    if not plan:
        return await _empty_response(state, emitter)

    all_done = [
        s for s in plan
        if s["status"] == "done" and s["action"] in ("chat", "call_service")
    ]
    if not all_done:
        return await _empty_response(state, emitter)

    await emitter.step_started("synthesizer")
    return await _synthesize(state, plan, emitter)


async def _handle_clarification(state: AgentState, emitter) -> AgentState:
    question = state.get("clarification_question", "Could you provide more details?")

    await emitter.step_started("synthesizer")
    msg_id = await emitter.stream_text(question)
    await emitter.step_finished("synthesizer")

    return {
        **state,
        "response_text": question,
        "response_components": [],
        "response_narrative": {
            "mood": "caring",
            "next_actions": [],
        },
        "intents": ["clarify"],
        "next_node": "end",
    }


async def _synthesize(state: AgentState, plan: list[PlanStep], emitter) -> AgentState:
    """Unified synthesis: refine raw service results in parallel, then generate final response."""

    service_steps = [
        s for s in plan
        if s["status"] == "done" and s["action"] == "call_service"
    ]

    all_sources: list[dict] = []
    if service_steps:
        for step in service_steps:
            step_sources = _extract_sources_from_step(step)
            step["sources"] = step_sources
            all_sources.extend(step_sources)

        await _refine_all_steps(service_steps, state["user_input"])

    system_prompt = build_prompt(
        state.get("emotional_context") or "",
        state.get("persona_title") or "",
        state.get("persona_description") or "",
    )

    chat_history = state.get("chat_history", [])
    messages = [{"role": "system", "content": system_prompt}]
    for msg in chat_history[-6:]:
        messages.append({"role": msg["role"], "content": msg["content"]})

    user_content = state["user_input"]
    service_context = _build_service_context(plan)

    if service_context:
        user_content += "\n\n---\n" + service_context
    messages.append({"role": "user", "content": user_content})

    try:
        raw = await acompletion(messages, temperature=0.7)
    except Exception as e:
        logger.warning(f"[Synthesizer] LLM error: {e}")
        raw = ""

    if raw:
        text, narrative, component = _parse_narrative(raw)
        logger.info(
            f"[Synthesizer] LLM output parsed: "
            f"has_component={component is not None}"
        )
    else:
        text = _fallback_text(plan, state["user_input"])
        narrative = {"mood": "neutral", "next_actions": []}
        component = None

    final_components = _extract_components(component)

    intents = list({
        "service_call" if s["action"] == "call_service" else s["action"]
        for s in plan
        if s["action"] in ("call_service", "chat")
    }) or ["chat"]

    logger.info(
        f"[Synthesizer] Done: {len(final_components)} components, "
        f"intents={intents}, mood={narrative.get('mood', 'none')}, "
        f"sources={len(all_sources)}"
    )

    msg_id = await emitter.stream_text(text)

    if final_components:
        await emitter.custom("genui:components", final_components)
    if narrative:
        await emitter.custom("genui:narrative", narrative)
    if all_sources:
        await emitter.custom("genui:sources", all_sources)

    await emitter.step_finished("synthesizer")

    return {
        **state,
        "response_text": text,
        "response_components": final_components,
        "response_narrative": narrative,
        "intents": intents,
        "next_node": "end",
    }


async def _refine_step(step: PlanStep, user_input: str) -> None:
    """Call a fast LLM to distill a single step's raw data into a concise fragment.

    The result is written back to step["refined_fragment"]. If the LLM call
    fails, we fall back to a truncated version of the raw JSON.
    """
    result = step.get("result") or {}
    data = result.get("data")
    if not data:
        step["refined_fragment"] = ""
        return

    raw_json = json.dumps(data, ensure_ascii=False, default=str)
    if len(raw_json) < 800:
        step["refined_fragment"] = raw_json
        return

    truncated = raw_json[:_MAX_RAW_PER_STEP]
    if len(raw_json) > _MAX_RAW_PER_STEP:
        truncated += f"\n... (truncated, {len(raw_json)} chars total)"

    params = step.get("parameters") or {}
    params_str = json.dumps(params, ensure_ascii=False, default=str) if params else ""

    messages = [
        {"role": "system", "content": REFINE_SYSTEM_PROMPT},
        {
            "role": "user",
            "content": (
                f"User question: {user_input}\n"
                f"Service: {step.get('service_id', 'unknown')}\n"
                f"Parameters: {params_str}\n"
                f"Purpose: {step.get('reason', '')}\n\n"
                f"Raw data:\n{truncated}"
            ),
        },
    ]

    try:
        fragment = await acompletion(
            messages, fast=True, temperature=0.15,
        )

        step["refined_fragment"] = fragment.strip()
        logger.info(
            f"[Refine] Step {step['step_id']}: "
            f"{len(raw_json)} chars → {len(step['refined_fragment'])} chars"
        )
    except Exception as e:
        logger.warning(f"[Refine] Step {step['step_id']} LLM failed: {e}, using truncated raw")
        step["refined_fragment"] = raw_json[:3000] + "..." if len(raw_json) > 3000 else raw_json


async def _refine_all_steps(steps: list[PlanStep], user_input: str) -> None:
    """Refine all service steps in parallel."""
    await asyncio.gather(*[_refine_step(s, user_input) for s in steps])


def _build_service_context(plan: list[PlanStep]) -> str:
    """Build context string from refined service results."""
    parts = []
    for step in plan:
        if step["status"] not in ("done", "error"):
            continue

        header = f"### Step {step['step_id']}: {step['reason']}"
        if step["status"] == "error":
            error = (step.get("result") or {}).get("error", "Unknown error")
            parts.append(f"{header}\nStatus: Failed — {error}")
            continue

        if step["action"] == "call_service":
            sid = (step.get("result") or {}).get(
                "service_id", step.get("service_id", "")
            )
            fragment = step.get("refined_fragment", "")
            if not fragment:
                data = (step.get("result") or {}).get("data", {})
                fragment = json.dumps(data, ensure_ascii=False, default=str)
                if len(fragment) > 3000:
                    fragment = fragment[:3000] + "..."
            parts.append(f"{header} [{sid}]\n{fragment}")
        elif step["action"] == "chat":
            raw = (step.get("result") or {}).get("raw_response", "")
            if not raw:
                continue
            if len(raw) > 1500:
                raw = raw[:1500] + "..."
            parts.append(f"{header}\n{raw}")

    if not parts:
        return ""
    return f"## Service Execution Results ({len(parts)} steps)\n\n" + "\n\n".join(parts)


def _extract_components(component: Optional[dict]) -> list[dict]:
    """Extract component list from LLM output."""
    if not component or not isinstance(component, dict):
        return []
    if component.get("layout"):
        return component.get("children", [])
    if component.get("name"):
        return [component]
    return []


def _fallback_text(plan: list[PlanStep], user_input: str) -> str:
    success_steps = [
        s for s in plan
        if s["status"] == "done" and s["action"] == "call_service"
    ]
    if success_steps:
        return f"Completed {len(success_steps)} queries. Please see the results above."
    return f"Received your question: {user_input}"


def _parse_narrative(raw_text: str) -> tuple[str, dict, dict | None]:
    """Parse narrative JSON from LLM output."""
    text = raw_text.strip()
    if text.startswith("```json"):
        text = text[7:]
    elif text.startswith("```"):
        text = text[3:]
    if text.endswith("```"):
        text = text[:-3]
    text = text.strip()

    try:
        data = json.loads(text)
        if not isinstance(data, dict):
            return raw_text, {}, None

        if "opener" in data:
            plain = data.get("opener", "")
            if data.get("insight"):
                plain += "\n\n" + data["insight"]
            narrative = {
                "opener": data.get("opener", ""),
                "insight": data.get("insight", ""),
                "mood": data.get("mood", "neutral"),
                "next_actions": data.get("next_actions", []),
            }
            component = data.get("component")
            return plain, narrative, component if isinstance(component, dict) else None

        if "text" in data:
            component = data.get("component")
            narrative = {
                "opener": data["text"],
                "insight": "",
                "mood": data.get("mood", "neutral"),
                "next_actions": data.get("next_actions", []),
            }
            return data["text"], narrative, component if isinstance(component, dict) else None

    except (json.JSONDecodeError, ValueError, KeyError):
        pass

    return raw_text, {}, None


def _extract_sources_from_step(step: PlanStep) -> list[dict]:
    """Extract source URLs from raw service result data.

    Handles the 智谱 web-search format (search_result[].{title, link, media, icon})
    and falls back to generic URL extraction for other services.
    """
    result = step.get("result") or {}
    data = result.get("data")
    if not data or not isinstance(data, dict):
        return []

    sources: list[dict] = []
    seen_urls: set[str] = set()

    search_results = data.get("search_result") or data.get("results") or []
    if isinstance(search_results, list):
        for item in search_results:
            if not isinstance(item, dict):
                continue
            url = item.get("link") or item.get("url") or ""
            if not url or url in seen_urls:
                continue
            seen_urls.add(url)
            sources.append({
                "title": item.get("title", ""),
                "url": url,
                "siteName": item.get("media") or _domain_from_url(url),
                "icon": item.get("icon", ""),
            })

    return sources


def _domain_from_url(url: str) -> str:
    try:
        from urllib.parse import urlparse
        return urlparse(url).netloc.removeprefix("www.")
    except Exception:
        return ""


async def _empty_response(state: AgentState, emitter) -> AgentState:
    text = "I didn't quite understand your question. Could you rephrase it?"
    await emitter.step_started("synthesizer")
    await emitter.stream_text(text)
    await emitter.step_finished("synthesizer")
    return {
        **state,
        "response_text": text,
        "response_components": [],
        "response_narrative": {"mood": "neutral", "next_actions": []},
        "intents": ["chat"],
        "next_node": "end",
    }
