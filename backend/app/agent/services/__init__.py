"""
Unified service layer.

Manages registration, loading, and invocation of all external services.
Services are declared in services.yaml and dispatched at runtime.
"""

from .registry import ServiceRegistry, ServiceConfig, service_registry
from .executor import ServiceExecutor
from .loader import load_and_register_services

__all__ = [
    "ServiceRegistry", "ServiceConfig",
    "ServiceExecutor",
    "service_registry",
    "load_and_register_services",
]
