"""
Service adapter base class.

Defines the unified service call interface and result model.
"""

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional


@dataclass
class ServiceResult:
    """Normalized service call result."""
    service_id: str
    success: bool
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None


class ServiceAdapter(ABC):
    """Abstract base class for service adapters."""

    @abstractmethod
    async def call(
        self,
        service_id: str,
        parameters: Dict[str, Any],
    ) -> ServiceResult:
        """Call a service and return a normalized result."""
        ...

    async def call_batch(
        self,
        calls: List[tuple[str, Dict[str, Any]]],
    ) -> List[ServiceResult]:
        """Batch parallel calls; default implementation uses asyncio.gather."""
        import asyncio
        tasks = [self.call(sid, params) for sid, params in calls]
        results = await asyncio.gather(*tasks, return_exceptions=True)

        final = []
        for i, r in enumerate(results):
            if isinstance(r, Exception):
                final.append(ServiceResult(
                    service_id=calls[i][0],
                    success=False,
                    error=str(r),
                ))
            else:
                final.append(r)
        return final

    async def close(self):
        """Release resources; subclasses override as needed."""
        pass
