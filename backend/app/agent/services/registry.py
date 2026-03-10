"""
Service registry.

Manages all external services (REST APIs), providing service discovery
and description generation for LLM consumption.
Service configs are loaded from services.yaml — nothing is hard-coded.
"""

import logging
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional

logger = logging.getLogger(__name__)


@dataclass
class ServiceConfig:
    """Configuration for a single service."""
    id: str
    name: str
    description: str
    service_type: str = "rest"
    parameters_schema: Dict[str, Any] = field(default_factory=dict)

    endpoint: str = ""
    method: str = "POST"
    headers: Dict[str, str] = field(default_factory=dict)
    timeout: float = 30.0
    payload_defaults: Dict[str, Any] = field(default_factory=dict)

    enabled: bool = True


class ServiceRegistry:

    def __init__(self):
        self._services: Dict[str, ServiceConfig] = {}

    def register(self, config: ServiceConfig):
        self._services[config.id] = config
        logger.info(f"[Registry] Registered: {config.id} ({config.name})")

    def unregister(self, service_id: str):
        self._services.pop(service_id, None)

    def get(self, service_id: str) -> Optional[ServiceConfig]:
        return self._services.get(service_id)

    def list_all(self) -> List[ServiceConfig]:
        return list(self._services.values())

    def list_enabled(self) -> List[ServiceConfig]:
        return [s for s in self._services.values() if s.enabled]

    def get_services_for_llm(self, service_ids: Optional[List[str]] = None) -> str:
        """Generate a human-readable service description for LLM prompts.

        - service_ids is None  → auto mode, all enabled services are included
        - service_ids is []    → no services allowed, chat-only
        - service_ids is [...]  → only the specified services
        """
        if service_ids is None:
            services = self.list_enabled()
        elif len(service_ids) == 0:
            return ""
        else:
            services = [self._services[sid] for sid in service_ids if sid in self._services]

        if not services:
            return ""

        lines = []
        for svc in services:
            lines.append(f"### {svc.id}: {svc.name}")
            lines.append(f"Description: {svc.description}")
            props = svc.parameters_schema.get("properties", {})
            required = svc.parameters_schema.get("required", [])
            if props:
                lines.append("Parameters:")
                for pname, pdef in props.items():
                    req_mark = " (required)" if pname in required else " (optional)"
                    desc = pdef.get("description", "")
                    ptype = pdef.get("type", "string")
                    lines.append(f"  - {pname}{req_mark}: {ptype} — {desc}")
            lines.append("")

        return "\n".join(lines)

    def get_service_schema(self, service_id: str) -> Optional[Dict[str, Any]]:
        svc = self._services.get(service_id)
        if svc:
            return svc.parameters_schema
        return None

    def clear(self):
        """Remove all registered services."""
        self._services.clear()


service_registry = ServiceRegistry()
