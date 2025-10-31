import os
import time
from typing import Dict, Any
import requests
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type

DEFAULT_TIMEOUT = 10

class RateLimitError(Exception):
    pass

@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=1, max=8), reraise=True,
       retry=retry_if_exception_type((requests.RequestException, RateLimitError)))
def http_get(url: str, headers: Dict[str, str] | None = None, params: Dict[str, Any] | None = None) -> Dict[str, Any]:
    resp = requests.get(url, headers=headers, params=params, timeout=DEFAULT_TIMEOUT)
    if resp.status_code == 429:
        raise RateLimitError("rate limited")
    resp.raise_for_status()
    return resp.json()  # may raise if not JSON; acceptable for ingestion


def get_secret_env(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(f"Missing required environment variable: {name}")
    return value
