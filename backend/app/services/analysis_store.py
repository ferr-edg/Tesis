from __future__ import annotations

from typing import Any

_latest: dict[str, Any] | None = None


def save_analysis(payload: dict[str, Any] | None) -> None:
    global _latest
    _latest = payload


def get_latest() -> dict[str, Any] | None:
    return _latest
