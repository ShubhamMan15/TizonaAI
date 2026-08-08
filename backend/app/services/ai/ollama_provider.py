import requests

from app.services.ai.prompt import SOC_SYSTEM_PROMPT

OLLAMA_URL = "http://127.0.0.1:11434/api/generate"
OLLAMA_MODEL = "llama3.2:3b"


def ask_ollama(prompt: str) -> str:
    full_prompt = f"""
{SOC_SYSTEM_PROMPT}

USER QUESTION:
{prompt}

Provide the answer directly and professionally.
"""

    response = requests.post(
        OLLAMA_URL,
        json={
            "model": OLLAMA_MODEL,
            "prompt": full_prompt,
            "stream": False,
        },
        timeout=300,
    )

    response.raise_for_status()

    data = response.json()

    return data.get("response", "")
