"""Corporate configuration service for AI Agent Builder.

Manages corporate-specific settings, LLM endpoints, and security policies.
"""

import json
import os
from pathlib import Path
from typing import Any

from pydantic import BaseModel, Field
from pydantic_settings import BaseSettings


class LLMEndpointConfig(BaseModel):
    """Configuration for a corporate LLM endpoint."""

    name: str
    url: str
    api_key_env_var: str | None = None
    models: list[str] = Field(default_factory=lambda: ["default"])
    default_model: str = "default"


class LocalModelsConfig(BaseModel):
    """Configuration for local model support."""

    enabled: bool = True
    models_directory: str = "/opt/ai-agent-builder/models"
    supported_formats: list[str] = Field(default_factory=lambda: ["gguf", "safetensors"])


class ProxySettings(BaseModel):
    """Corporate proxy settings."""

    http_proxy: str | None = None
    https_proxy: str | None = None
    no_proxy: str | None = "localhost,127.0.0.1"


class CorporateSettings(BaseModel):
    """Corporate-specific settings."""

    llm_endpoints: list[LLMEndpointConfig] = Field(default_factory=list)
    local_models: LocalModelsConfig = Field(default_factory=LocalModelsConfig)
    blocked_providers: list[str] = Field(
        default_factory=lambda: [
            "openai",
            "anthropic",
            "google",
            "cohere",
            "huggingface",
            "groq",
            "mistral",
            "aws",
            "azure",
        ]
    )
    proxy_settings: ProxySettings = Field(default_factory=ProxySettings)


class SecuritySettings(BaseModel):
    """Security settings."""

    require_authentication: bool = True
    session_timeout_minutes: int = 60
    enable_audit_logging: bool = True
    audit_log_path: str = "/var/log/ai-agent-builder/audit.log"


class FeatureSettings(BaseModel):
    """Feature flags and restrictions."""

    disable_external_integrations: bool = True
    enable_local_storage_only: bool = True
    allowed_file_types: list[str] = Field(default_factory=lambda: ["pdf", "docx", "txt", "csv", "json"])
    max_file_size_mb: int = 50


class CorporateConfig(BaseSettings):
    """Main corporate configuration."""

    app_name: str = "AI Agent Builder"
    corporate_settings: CorporateSettings = Field(default_factory=CorporateSettings)
    security: SecuritySettings = Field(default_factory=SecuritySettings)
    features: FeatureSettings = Field(default_factory=FeatureSettings)

    @classmethod
    def load_from_file(cls, config_path: str | Path | None = None) -> "CorporateConfig":
        """Load configuration from a JSON file.

        Args:
            config_path: Path to the configuration file. If None, tries default locations.

        Returns:
            CorporateConfig instance
        """
        if config_path is None:
            # Try default locations
            possible_paths = [
                Path("/etc/ai-agent-builder/config.json"),
                Path.home() / ".ai-agent-builder" / "config.json",
                Path("corporate_config.json"),
                Path("config.json"),
            ]

            for path in possible_paths:
                if path.exists():
                    config_path = path
                    break

        if config_path is None:
            # Return default config
            return cls()

        config_path = Path(config_path)
        if not config_path.exists():
            msg = f"Configuration file not found: {config_path}"
            raise FileNotFoundError(msg)

        with open(config_path) as f:
            config_data = json.load(f)

        return cls(**config_data)

    def get_llm_endpoint(self, name: str | None = None) -> LLMEndpointConfig | None:
        """Get LLM endpoint configuration by name.

        Args:
            name: Name of the endpoint. If None, returns the first endpoint.

        Returns:
            LLMEndpointConfig or None if not found
        """
        if not self.corporate_settings.llm_endpoints:
            return None

        if name is None:
            return self.corporate_settings.llm_endpoints[0]

        for endpoint in self.corporate_settings.llm_endpoints:
            if endpoint.name == name:
                return endpoint

        return None

    def get_api_key(self, endpoint: LLMEndpointConfig) -> str | None:
        """Get API key for an endpoint from environment variable.

        Args:
            endpoint: The endpoint configuration

        Returns:
            API key or None
        """
        if endpoint.api_key_env_var:
            return os.getenv(endpoint.api_key_env_var)
        return None

    def is_provider_blocked(self, provider: str) -> bool:
        """Check if a provider is blocked.

        Args:
            provider: Provider name (e.g., 'openai', 'anthropic')

        Returns:
            True if blocked, False otherwise
        """
        return provider.lower() in [p.lower() for p in self.corporate_settings.blocked_providers]

    def setup_proxy(self) -> None:
        """Configure system proxy settings from corporate config."""
        proxy = self.corporate_settings.proxy_settings

        if proxy.http_proxy:
            os.environ["HTTP_PROXY"] = proxy.http_proxy
        if proxy.https_proxy:
            os.environ["HTTPS_PROXY"] = proxy.https_proxy
        if proxy.no_proxy:
            os.environ["NO_PROXY"] = proxy.no_proxy


# Global configuration instance
_config: CorporateConfig | None = None


def get_corporate_config() -> CorporateConfig:
    """Get the global corporate configuration instance.

    Returns:
        CorporateConfig instance
    """
    global _config
    if _config is None:
        try:
            _config = CorporateConfig.load_from_file()
        except Exception:
            # Fall back to default config
            _config = CorporateConfig()

    return _config


def reload_config(config_path: str | Path | None = None) -> CorporateConfig:
    """Reload corporate configuration from file.

    Args:
        config_path: Path to configuration file

    Returns:
        CorporateConfig instance
    """
    global _config
    _config = CorporateConfig.load_from_file(config_path)
    return _config