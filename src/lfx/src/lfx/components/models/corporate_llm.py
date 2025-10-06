"""Corporate LLM Model Component for AI Agent Builder.

This component provides a wrapper around corporate-approved LLM endpoints,
replacing third-party cloud LLM integrations.
"""

import json
from typing import Any

import httpx
from langchain_core.language_models import BaseChatModel, SimpleChatModel
from langchain_core.messages import AIMessage, BaseMessage, HumanMessage, SystemMessage
from langchain_core.outputs import ChatGeneration, ChatResult

from lfx.base.models.model import LCModelComponent
from lfx.inputs.inputs import FloatInput, IntInput, SecretStrInput, StrInput
from lfx.template.field.base import Output


class CorporateLLMChatModel(SimpleChatModel):
    """Custom LangChain chat model for corporate LLM endpoints."""

    endpoint_url: str
    api_key: str = ""
    model_name: str = "default"
    temperature: float = 0.7
    max_tokens: int = 2048
    timeout: int = 60

    @property
    def _llm_type(self) -> str:
        return "corporate_llm"

    def _call(self, messages: list[BaseMessage], stop: list[str] | None = None, **kwargs: Any) -> str:
        """Call the corporate LLM endpoint."""
        # Convert LangChain messages to corporate API format
        formatted_messages = []
        for msg in messages:
            if isinstance(msg, HumanMessage):
                formatted_messages.append({"role": "user", "content": msg.content})
            elif isinstance(msg, AIMessage):
                formatted_messages.append({"role": "assistant", "content": msg.content})
            elif isinstance(msg, SystemMessage):
                formatted_messages.append({"role": "system", "content": msg.content})
            else:
                formatted_messages.append({"role": "user", "content": str(msg.content)})

        # Prepare request payload (OpenAI-compatible format)
        payload = {
            "model": self.model_name,
            "messages": formatted_messages,
            "temperature": self.temperature,
            "max_tokens": self.max_tokens,
        }

        if stop:
            payload["stop"] = stop

        # Make request to corporate endpoint
        headers = {
            "Content-Type": "application/json",
        }

        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"

        try:
            with httpx.Client(timeout=self.timeout) as client:
                response = client.post(
                    self.endpoint_url,
                    json=payload,
                    headers=headers,
                )
                response.raise_for_status()
                result = response.json()

            # Extract response text (OpenAI-compatible format)
            if "choices" in result and len(result["choices"]) > 0:
                return result["choices"][0]["message"]["content"]
            if "response" in result:
                return result["response"]
            if "content" in result:
                return result["content"]

            return str(result)

        except httpx.HTTPError as e:
            error_msg = f"Corporate LLM endpoint error: {e}"
            raise RuntimeError(error_msg) from e
        except Exception as e:
            error_msg = f"Unexpected error calling corporate LLM: {e}"
            raise RuntimeError(error_msg) from e

    async def _acall(self, messages: list[BaseMessage], stop: list[str] | None = None, **kwargs: Any) -> str:
        """Async call to the corporate LLM endpoint."""
        # Convert LangChain messages to corporate API format
        formatted_messages = []
        for msg in messages:
            if isinstance(msg, HumanMessage):
                formatted_messages.append({"role": "user", "content": msg.content})
            elif isinstance(msg, AIMessage):
                formatted_messages.append({"role": "assistant", "content": msg.content})
            elif isinstance(msg, SystemMessage):
                formatted_messages.append({"role": "system", "content": msg.content})
            else:
                formatted_messages.append({"role": "user", "content": str(msg.content)})

        # Prepare request payload
        payload = {
            "model": self.model_name,
            "messages": formatted_messages,
            "temperature": self.temperature,
            "max_tokens": self.max_tokens,
        }

        if stop:
            payload["stop"] = stop

        # Make async request
        headers = {
            "Content-Type": "application/json",
        }

        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"

        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(
                    self.endpoint_url,
                    json=payload,
                    headers=headers,
                )
                response.raise_for_status()
                result = response.json()

            # Extract response text
            if "choices" in result and len(result["choices"]) > 0:
                return result["choices"][0]["message"]["content"]
            if "response" in result:
                return result["response"]
            if "content" in result:
                return result["content"]

            return str(result)

        except httpx.HTTPError as e:
            error_msg = f"Corporate LLM endpoint error: {e}"
            raise RuntimeError(error_msg) from e
        except Exception as e:
            error_msg = f"Unexpected error calling corporate LLM: {e}"
            raise RuntimeError(error_msg) from e


class CorporateLLMComponent(LCModelComponent):
    """Component for corporate LLM integration in AI Agent Builder."""

    display_name = "Corporate LLM"
    description = "Connect to your organization's approved LLM endpoint"
    documentation = "https://docs.your-company.com/ai-agent-builder/corporate-llm"
    icon = "building"
    name = "CorporateLLM"
    category = "models"

    inputs = [
        *LCModelComponent._base_inputs,
        StrInput(
            name="endpoint_url",
            display_name="LLM Endpoint URL",
            info="The URL of your corporate LLM API endpoint (e.g., https://llm.internal.company.com/v1/chat/completions)",
            required=True,
        ),
        SecretStrInput(
            name="api_key",
            display_name="API Key",
            info="API key for authentication (if required)",
            required=False,
        ),
        StrInput(
            name="model_name",
            display_name="Model Name",
            info="The name of the model to use",
            value="default",
            advanced=True,
        ),
        FloatInput(
            name="temperature",
            display_name="Temperature",
            info="Controls randomness in responses (0.0 = deterministic, 1.0 = creative)",
            value=0.7,
            advanced=True,
        ),
        IntInput(
            name="max_tokens",
            display_name="Max Tokens",
            info="Maximum number of tokens to generate",
            value=2048,
            advanced=True,
        ),
        IntInput(
            name="timeout",
            display_name="Request Timeout (seconds)",
            info="Timeout for API requests",
            value=60,
            advanced=True,
        ),
    ]

    def build_model(self) -> BaseChatModel:
        """Build the corporate LLM chat model."""
        return CorporateLLMChatModel(
            endpoint_url=self.endpoint_url,
            api_key=self.api_key or "",
            model_name=self.model_name,
            temperature=float(self.temperature) if hasattr(self, "temperature") else 0.7,
            max_tokens=int(self.max_tokens) if hasattr(self, "max_tokens") else 2048,
            timeout=int(self.timeout) if hasattr(self, "timeout") else 60,
        )


__all__ = ["CorporateLLMComponent"]
