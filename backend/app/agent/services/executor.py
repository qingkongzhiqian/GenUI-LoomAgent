"""
Service executor.

Dispatches calls to the REST adapter based on service config.
Provides a unified interface for agent nodes.
"""

import asyncio
import logging
from typing import Any, Dict, List, Tuple

from .registry import ServiceConfig, service_registry
from .adapters.base import ServiceResult
from .adapters.rest import RestServiceAdapter

logger = logging.getLogger(__name__)

_rest_adapter = RestServiceAdapter()


class ServiceExecutor:

    def __init__(self):
        self.rest = _rest_adapter

    async def call_service(
        self,
        service_id: str,
        parameters: Dict[str, Any],
    ) -> Dict[str, Any]:
        """Call a single service and return a normalized result dict."""
        config = service_registry.get(service_id)
        if not config:
            return {
                "service_id": service_id,
                "success": False,
                "data": None,
                "error": f"Service not found: {service_id}",
            }

        result = await self.rest.call(
            service_id=service_id,
            parameters=parameters,
            endpoint=config.endpoint,
            method=config.method,
            headers=config.headers,
            timeout=config.timeout,
            payload_defaults=config.payload_defaults,
        )

        return {
            "service_id": result.service_id,
            "success": result.success,
            "data": result.data,
            "error": result.error,
        }

    async def call_services(
        self,
        calls: List[Tuple[str, Dict[str, Any]]],
    ) -> List[Dict[str, Any]]:
        """Call multiple services in parallel."""
        tasks = [self.call_service(sid, params) for sid, params in calls]
        results = await asyncio.gather(*tasks, return_exceptions=True)

        final = []
        for i, r in enumerate(results):
            if isinstance(r, Exception):
                sid = calls[i][0]
                final.append({
                    "service_id": sid,
                    "success": False,
                    "data": None,
                    "error": str(r),
                })
            else:
                final.append(r)
        return final

    async def close(self):
        await self.rest.close()
