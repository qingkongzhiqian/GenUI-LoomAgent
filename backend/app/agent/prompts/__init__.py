from .synthesizer_prompt import SYSTEM_PROMPT
from .memory_prompt import EXTRACTION_PROMPT
from .emotional_prompt import EMOTIONAL_ANALYSIS_PROMPT
from .refine_prompt import REFINE_SYSTEM_PROMPT

CHAT_SYSTEM_PROMPT = SYSTEM_PROMPT

__all__ = [
    "SYSTEM_PROMPT",
    "CHAT_SYSTEM_PROMPT",
    "EXTRACTION_PROMPT",
    "EMOTIONAL_ANALYSIS_PROMPT",
    "REFINE_SYSTEM_PROMPT",
]
