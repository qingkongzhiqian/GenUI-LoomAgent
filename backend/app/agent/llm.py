"""
Unified LLM call layer — powered by litellm.

All LLM calls go through this module. Configure via environment variables:
  LLM_MODEL      — Model identifier (e.g. openai/gpt-4o-mini, deepseek/deepseek-chat)
  LLM_API_KEY    — API Key
  LLM_BASE_URL   — Custom endpoint (optional; leave blank to use provider default)
  LLM_FAST_MODEL — Lightweight model for fast tasks (optional; defaults to LLM_MODEL)
"""

import re
from typing import AsyncGenerator

import litellm
from ..config import settings

litellm.drop_params = True

_model: str = settings.LLM_MODEL
_fast_model: str = settings.LLM_FAST_MODEL or _model
_api_key: str = settings.LLM_API_KEY
_base_url: str = settings.LLM_BASE_URL

_THINK_RE = re.compile(r"<think>[\s\S]*?</think>", re.DOTALL)


def _strip_think(text: str) -> str:
    """Strip Qwen3-style <think> reasoning blocks that break JSON parsing."""
    return _THINK_RE.sub("", text).strip()


def _build_kwargs(fast: bool, **kwargs) -> tuple[str, dict]:
    model = _fast_model if fast else _model
    if _api_key:
        kwargs["api_key"] = _api_key
    if _base_url:
        kwargs["api_base"] = _base_url
    if "qwen3" in model.lower():
        extra = kwargs.pop("extra_body", {}) or {}
        extra.setdefault("enable_thinking", False)
        kwargs["extra_body"] = extra
    kwargs.setdefault("timeout", 60)
    return model, kwargs


async def acompletion(messages: list, *, fast: bool = False, **kwargs) -> str:
    """Async LLM completion; returns plain text content."""
    model, kwargs = _build_kwargs(fast, **kwargs)
    response = await litellm.acompletion(model=model, messages=messages, **kwargs)
    content = response.choices[0].message.content or ""
    return _strip_think(content)


async def acompletion_stream(
    messages: list, *, fast: bool = False, **kwargs
) -> AsyncGenerator[str, None]:
    """Streaming LLM completion; yields text tokens."""
    model, kwargs = _build_kwargs(fast, **kwargs)
    response = await litellm.acompletion(
        model=model, messages=messages, stream=True, **kwargs
    )
    _inside_think = False
    async for chunk in response:
        delta = chunk.choices[0].delta
        if delta and delta.content:
            token = delta.content
            if "<think>" in token:
                _inside_think = True
                before = token[:token.index("<think>")]
                if before:
                    yield before
                continue
            if _inside_think:
                if "</think>" in token:
                    _inside_think = False
                    after = token[token.index("</think>") + len("</think>"):]
                    if after:
                        yield after
                continue
            yield token
