"""
REST API service adapter.

Handles HTTP API calls with GET/POST, custom headers,
and payload_defaults merging.
"""

import logging
from typing import Any, Dict

import httpx

from .base import ServiceAdapter, ServiceResult

logger = logging.getLogger(__name__)


class RestServiceAdapter(ServiceAdapter):
    """REST HTTP API adapter."""

    def __init__(self):
        self._client = httpx.AsyncClient(timeout=60.0)

    async def call(
        self,
        service_id: str,
        parameters: Dict[str, Any],
        *,
        endpoint: str = "",
        method: str = "POST",
        headers: Dict[str, str] | None = None,
        timeout: float = 30.0,
        payload_defaults: Dict[str, Any] | None = None,
    ) -> ServiceResult:
        payload = dict(payload_defaults or {})
        payload.update(parameters)

        logger.info(f"[REST] Calling {service_id}: {method} {endpoint}")
        logger.debug(f"[REST] Payload: {payload}")

        try:
            if method.upper() == "POST":
                response = await self._client.post(
                    endpoint,
                    headers=headers or {},
                    json=payload,
                    timeout=timeout,
                )
            else:
                response = await self._client.get(
                    endpoint,
                    headers=headers or {},
                    params=payload,
                    timeout=timeout,
                )

            response.raise_for_status()
            raw_data = response.json()

            return ServiceResult(
                service_id=service_id,
                success=True,
                data=raw_data,
            )

        except Exception as e:
            logger.error(f"[REST] Error calling {service_id}: {e}")
            return ServiceResult(
                service_id=service_id,
                success=False,
                error=str(e),
            )

    async def close(self):
        await self._client.aclose()
