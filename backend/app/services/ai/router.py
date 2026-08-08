from app.services.ai.gemini_provider import ask_gemini
from app.services.ai.ollama_provider import ask_ollama
from app.services.ai.prompt import SOC_SYSTEM_PROMPT


def build_prompt(user_prompt: str) -> str:
    return f"""
{SOC_SYSTEM_PROMPT}

USER REQUEST:
{user_prompt}

Provide a clear, accurate, practical cybersecurity response.
"""


def ask_ai(prompt: str, provider: str = "ollama") -> str:
    provider = provider.lower().strip()

    final_prompt = build_prompt(prompt)

    if provider == "ollama":
        return ask_ollama(final_prompt)

    if provider == "gemini":
        return ask_gemini(final_prompt)

    raise ValueError(
        f"Unsupported AI provider: {provider}"
    )
