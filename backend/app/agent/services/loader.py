"""
Service configuration loader.

Reads service definitions from services.yaml, resolves environment variable
references, creates ServiceConfig instances, and registers them with the
ServiceRegistry.
"""

import logging
import os
import re
from pathlib import Path
from typing import Any, Dict, List, Optional

import yaml

from .registry import ServiceConfig, ServiceRegistry

logger = logging.getLogger(__name__)

_ENV_VAR_PATTERN = re.compile(r"\$\{(\w+)\}")

DEFAULT_CONFIG_PATH = Path(__file__).resolve().parent.parent.parent.parent / "services.yaml"

_VALID_HTTP_METHODS = {"GET", "POST", "PUT", "PATCH", "DELETE"}


# ============================================================
# Config validation
# ============================================================

class ServiceConfigError(Exception):
    """Service configuration validation error."""
    def __init__(self, service_id: str, message: str):
        self.service_id = service_id
        super().__init__(f"Service '{service_id}': {message}")


def _validate_common(raw: dict, index: int) -> str:
    """Validate common required fields; returns service_id."""
    if not isinstance(raw, dict):
        raise ServiceConfigError(
            f"#[{index}]",
            f"配置项必须是字典，当前类型为 {type(raw).__name__}"
        )

    service_id = raw.get("id")
    if not service_id or not isinstance(service_id, str):
        raise ServiceConfigError(
            f"#[{index}]",
            "缺少必填字段 'id'（服务唯一标识，字符串类型）"
        )

    if not raw.get("description"):
        logger.warning(
            f"[Loader] Service '{service_id}': 建议填写 description 字段，"
            "AI 需要根据描述判断何时调用此服务"
        )

    return service_id


def _validate_rest(raw: dict, service_id: str):
    """Validate required fields for a REST service."""
    if not raw.get("endpoint"):
        raise ServiceConfigError(
            service_id,
            "REST 服务缺少必填字段 'endpoint'（HTTP 请求地址）"
        )

    method = raw.get("method", "POST").upper()
    if method not in _VALID_HTTP_METHODS:
        raise ServiceConfigError(
            service_id,
            f"不支持的 HTTP 方法 '{method}'，有效值: {', '.join(_VALID_HTTP_METHODS)}"
        )


# ============================================================
# Environment variable handling
# ============================================================

def _resolve_env_vars(value: Any) -> Any:
    """Recursively resolve ${VAR_NAME} environment variable references in strings."""
    if isinstance(value, str):
        def _replace(match):
            var_name = match.group(1)
            return os.environ.get(var_name, "")
        return _ENV_VAR_PATTERN.sub(_replace, value)

    if isinstance(value, dict):
        return {k: _resolve_env_vars(v) for k, v in value.items()}

    if isinstance(value, list):
        return [_resolve_env_vars(item) for item in value]

    return value


def _check_required_env(requires: List[str]) -> bool:
    """Check that all required env vars exist and are non-empty."""
    for var in requires:
        val = os.environ.get(var, "")
        if not val or val.startswith("your-") or val == "sk-xxxxxxxx":
            return False
    return True


# ============================================================
# Parsing
# ============================================================

def _parse_rest_service(raw: dict) -> Optional[ServiceConfig]:
    """Parse a single REST service entry from YAML into a ServiceConfig."""
    service_id = raw["id"]

    requires = raw.get("requires_env", [])
    if requires and not _check_required_env(requires):
        missing = [v for v in requires if not os.environ.get(v, "")]
        logger.info(f"[Loader] Skipping '{service_id}': env vars not set: {missing}")
        return None

    _validate_rest(raw, service_id)
    resolved = _resolve_env_vars(raw)

    return ServiceConfig(
        id=resolved["id"],
        name=resolved.get("name", service_id),
        description=resolved.get("description", ""),
        service_type="rest",
        parameters_schema=resolved.get("parameters_schema", {}),
        endpoint=resolved.get("endpoint", ""),
        method=resolved.get("method", "POST"),
        headers=resolved.get("headers", {}),
        timeout=float(resolved.get("timeout", 30)),
        payload_defaults=resolved.get("payload_defaults", {}),
        enabled=resolved.get("enabled", True),
    )


# ============================================================
# Loading and registration
# ============================================================

def load_services_config(config_path: Optional[str] = None) -> dict:
    """Load and parse the services.yaml config file."""
    path = Path(config_path) if config_path else DEFAULT_CONFIG_PATH
    if not path.exists():
        logger.warning(
            f"[Loader] Config not found: {path}\n"
            f"         Run: cp services.example.yaml services.yaml"
        )
        return {"services": []}

    try:
        with open(path, "r", encoding="utf-8") as f:
            config = yaml.safe_load(f)
        if not config or not isinstance(config, dict):
            return {"services": []}
        logger.info(f"[Loader] Loaded config from {path}")
        return config
    except yaml.YAMLError as e:
        logger.error(f"[Loader] YAML syntax error in {path}:\n  {e}")
        return {"services": []}
    except Exception as e:
        logger.error(f"[Loader] Failed to load config from {path}: {e}")
        return {"services": []}


async def load_and_register_services(
    registry: ServiceRegistry,
    config_path: Optional[str] = None,
) -> dict:
    """Load service configs from YAML and register them."""
    config = load_services_config(config_path)
    services_raw = config.get("services")

    if services_raw is None:
        services_raw = []
    if not isinstance(services_raw, list):
        logger.error("[Loader] 'services' field must be a list in services.yaml")
        services_raw = []

    stats: Dict[str, Any] = {
        "rest_count": 0,
        "skipped": 0,
        "errors": [],
    }

    for index, raw in enumerate(services_raw):
        try:
            _validate_common(raw, index)
        except ServiceConfigError as e:
            stats["errors"].append(str(e))
            logger.error(f"[Loader] {e}")
            continue

        try:
            svc = _parse_rest_service(raw)
        except ServiceConfigError as e:
            stats["errors"].append(str(e))
            logger.error(f"[Loader] {e}")
            continue

        if svc:
            registry.register(svc)
            stats["rest_count"] += 1
        else:
            stats["skipped"] += 1

    parts = []
    if stats["rest_count"]:
        parts.append(f"{stats['rest_count']} services")
    if stats["skipped"]:
        parts.append(f"{stats['skipped']} skipped")
    if stats["errors"]:
        parts.append(f"{len(stats['errors'])} errors")

    summary = ", ".join(parts) if parts else "no services configured"
    logger.info(f"[Loader] Services: {summary}")

    return stats
