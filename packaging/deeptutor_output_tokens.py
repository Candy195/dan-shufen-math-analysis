"""Apply the app's output policy at the bundled model request boundaries."""

from contextlib import asynccontextmanager
from contextvars import ContextVar
from functools import wraps
from urllib.parse import urlsplit

from deeptutor_identity import apply_identity, named_messages, named_prompt


# The official DeepSeek API otherwise defaults to a smaller, mode-specific limit.
DEEPSEEK_MAX_OUTPUT = 393_216
exam_extraction = ContextVar("shufendan_exam_extraction", default=False)
_OUTPUT_FIELDS = ("max_tokens", "max_completion_tokens", "max_output_tokens")


def _deepseek(url):
    return urlsplit(str(url)).hostname == "api.deepseek.com"


def _request_options(options, url, field):
    updated = {name: value for name, value in options.items() if name not in _OUTPUT_FIELDS}
    if isinstance(updated.get("extra_body"), dict):
        updated["extra_body"] = {
            name: value for name, value in updated["extra_body"].items()
            if name not in _OUTPUT_FIELDS
        }
    if _deepseek(url):
        updated[field] = DEEPSEEK_MAX_OUTPUT
    return updated


def configure_output_tokens():
    from anthropic import APIError
    from anthropic.resources.messages import AsyncMessages
    from openai.resources.chat.completions import AsyncCompletions
    from openai.resources.responses import AsyncResponses
    from deeptutor.runtime.ts_engine.client import EngineClient
    from deeptutor.services.llm.metrics import current_usage
    from deeptutor.services.llm.provider_core import codebuddy_provider

    def learning_request():
        return current_usage.get() is not None or exam_extraction.get()

    def prepare_model_request(create, limit_field, prompt_field):
        @wraps(create)
        async def request(resource, **options):
            if learning_request():
                options = _request_options(options, resource._client.base_url, limit_field)
            return await create(resource, **apply_identity(options, prompt_field))

        return request

    AsyncCompletions.create = prepare_model_request(AsyncCompletions.create, "max_tokens", "messages")
    AsyncResponses.create = prepare_model_request(AsyncResponses.create, "max_output_tokens", "instructions")

    native = EngineClient.run_native

    @wraps(native)
    async def run_native(client, host, payload, *, kind="native"):
        provider = payload.get("provider")
        if learning_request() and provider and isinstance(provider.get("completion"), dict):
            completion = _request_options(
                provider["completion"], provider["endpoint"], "max_tokens"
            )
            payload = {**payload, "provider": {**provider, "completion": completion}}
        seed = payload.get("seed")
        if isinstance(seed, dict):
            payload = {**payload, "seed": {**seed, "system": named_prompt(seed.get("system"))}}
        if "messages" in payload:
            payload = {**payload, "messages": named_messages(payload["messages"])}
        return await native(client, host, payload, kind=kind)

    EngineClient.run_native = run_native

    async def messages_options(resource, options):
        options = apply_identity(options, "system")
        client = resource._client
        if _deepseek(client.base_url):
            return _request_options(options, client.base_url, "max_tokens")
        # Anthropic's SDK requires max_tokens. Use the provider's model metadata
        # when available, preserving compatibility with older servers and gateways.
        model = options["model"]
        limits = client.__dict__.setdefault("_shufendan_output_limits", {})
        if model not in limits:
            try:
                info = await client.models.retrieve(model, timeout=5, extra_headers=options.get("extra_headers"))
                maximum = getattr(info, "max_tokens", None)
                limits[model] = maximum if isinstance(maximum, int) and maximum > 0 else None
            except (APIError, AttributeError):
                limits[model] = None
        maximum = limits[model]
        if maximum is None:
            return options
        updated = _request_options(options, client.base_url, "max_tokens")
        updated["max_tokens"] = maximum
        thinking = updated.get("thinking")
        if isinstance(thinking, dict) and thinking.get("type") == "enabled":
            budget = thinking.get("budget_tokens")
            if isinstance(budget, int) and budget >= maximum:
                updated["thinking"] = {**thinking, "budget_tokens": maximum - 1}
        return updated

    create_message = AsyncMessages.create
    stream_message = AsyncMessages.stream

    @wraps(create_message)
    async def message(resource, **options):
        if not learning_request():
            return await create_message(resource, **apply_identity(options, "system"))
        updated = await messages_options(resource, options)
        if updated["max_tokens"] > options["max_tokens"] and options.get("stream") is not True:
            updated.pop("stream", None)
            async with stream_message(resource, **updated) as stream:
                return await stream.get_final_message()
        return await create_message(resource, **updated)

    @wraps(stream_message)
    def stream(resource, **options):
        if not learning_request():
            return stream_message(resource, **apply_identity(options, "system"))

        @asynccontextmanager
        async def open_stream():
            updated = await messages_options(resource, options)
            async with stream_message(resource, **updated) as response:
                yield response

        return open_stream()

    AsyncMessages.create = message
    AsyncMessages.stream = stream

    build_options = codebuddy_provider._build_options

    @wraps(build_options)
    def codebuddy_options(sdk, model, max_tokens, *args, **kwargs):
        return build_options(sdk, model, 0 if learning_request() else max_tokens, *args, **kwargs)

    codebuddy_provider._build_options = codebuddy_options
