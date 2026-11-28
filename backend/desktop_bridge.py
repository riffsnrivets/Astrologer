"""Thread-safe in-process bridge between FastAPI endpoints and the Dual-WebView2 Desktop Shell."""

from __future__ import annotations

import queue
import threading
from dataclasses import dataclass, field
from typing import Any, Dict, List, Literal, Optional

AI_TARGET_URLS: Dict[str, str] = {
    "gemini": "https://gemini.google.com/app",
    "chatgpt": "https://chatgpt.com/",
    "claude": "https://claude.ai/new",
}


@dataclass
class DesktopCommand:
    kind: str
    payload: Dict[str, Any] = field(default_factory=dict)


class DesktopBridge:
    """Shared state and command queue polled by the WinForms STA UI thread."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._commands: "queue.Queue[DesktopCommand]" = queue.Queue()
        self.desktop_mode: bool = False
        self.browser_visible: bool = False
        self.layout_mode: Literal["app_only", "split", "browser_full"] = "app_only"
        self.current_url: str = AI_TARGET_URLS["gemini"]
        self.active_profile_name: str = "Clara Bennett"
        self.active_focus_mode: str = "general"
        self.active_lang: str = "en"
        self.last_prompt_used: str = ""
        self.last_saved_reading_id: Optional[str] = None
        self.last_capture_status: Optional[str] = None

    def activate_desktop_shell(self) -> None:
        with self._lock:
            self.desktop_mode = True

    def get_state_dict(self) -> Dict[str, Any]:
        with self._lock:
            return {
                "desktop_mode": self.desktop_mode,
                "browser_visible": self.browser_visible,
                "layout_mode": self.layout_mode,
                "current_url": self.current_url,
                "last_saved_reading_id": self.last_saved_reading_id,
                "last_capture_status": self.last_capture_status,
            }

    def update_ui_state(
        self,
        *,
        browser_visible: Optional[bool] = None,
        layout_mode: Optional[Literal["app_only", "split", "browser_full"]] = None,
        current_url: Optional[str] = None,
        last_saved_reading_id: Optional[str] = None,
        last_capture_status: Optional[str] = None,
    ) -> None:
        with self._lock:
            if browser_visible is not None:
                self.browser_visible = browser_visible
            if layout_mode is not None:
                self.layout_mode = layout_mode
            if current_url is not None:
                self.current_url = current_url
            if last_saved_reading_id is not None:
                self.last_saved_reading_id = last_saved_reading_id
            if last_capture_status is not None:
                self.last_capture_status = last_capture_status

    def set_context(
        self,
        profile_name: str,
        focus_mode: str = "general",
        lang: str = "tr",
        prompt_used: str = "",
    ) -> None:
        with self._lock:
            if profile_name:
                self.active_profile_name = profile_name
            self.active_focus_mode = focus_mode
            self.active_lang = lang
            if prompt_used:
                self.last_prompt_used = prompt_used

    def get_context(self) -> Dict[str, str]:
        with self._lock:
            return {
                "profile_name": self.active_profile_name,
                "focus_mode": self.active_focus_mode,
                "lang": self.active_lang,
                "prompt_used": self.last_prompt_used,
            }

    def enqueue(self, kind: str, **payload: Any) -> None:
        self._commands.put(DesktopCommand(kind=kind, payload=payload))

    def drain_commands(self) -> List[DesktopCommand]:
        items: List[DesktopCommand] = []
        while True:
            try:
                items.append(self._commands.get_nowait())
            except queue.Empty:
                break
        return items


desktop_bridge = DesktopBridge()
