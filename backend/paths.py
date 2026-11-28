"""Centralized filesystem path resolver for Dev, Frozen Installed, and Frozen Portable modes."""

from __future__ import annotations

import os
import sys
from pathlib import Path


def is_frozen() -> bool:
    return bool(getattr(sys, "frozen", False))


def get_bundle_dir() -> Path:
    """Directory containing bundled read-only assets (`data/ephem`, `data/atlas.as`, `frontend/dist`, icons)."""
    if is_frozen():
        meipass = getattr(sys, "_MEIPASS", None)
        if meipass:
            return Path(meipass)
        return Path(sys.executable).resolve().parent
    return Path(__file__).resolve().parent.parent


def get_exe_dir() -> Path:
    """Directory containing `Astrologer.exe` when frozen, or project root in dev."""
    if is_frozen():
        return Path(sys.executable).resolve().parent
    return Path(__file__).resolve().parent.parent


def is_portable_mode() -> bool:
    """True when running from a Portable release folder containing `portable.mode`."""
    if not is_frozen():
        return False
    return (get_exe_dir() / "portable.mode").exists()


def get_user_data_dir() -> Path:
    """Writable directory for user profiles, AI reading archive, WebView2 session, and logs."""
    if is_frozen():
        exe_dir = get_exe_dir()
        if (exe_dir / "portable.mode").exists():
            target = exe_dir / "user_data"
        else:
            local_app = os.environ.get("LOCALAPPDATA")
            base = Path(local_app) if local_app else (Path.home() / "AppData" / "Local")
            target = base / "RiffsAndRivets" / "Astrologer"
        target.mkdir(parents=True, exist_ok=True)
        return target

    target = Path(__file__).resolve().parent.parent / "data"
    target.mkdir(parents=True, exist_ok=True)
    return target


BUNDLE_DIR: Path = get_bundle_dir()
USER_DATA_DIR: Path = get_user_data_dir()
