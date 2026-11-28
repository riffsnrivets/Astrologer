"""Astrologer Lite v2.0 — Dual-WebView2 Studio & Embedded Gemini Explorer Shell.

Creates a single native Windows desktop window (`SplitContainer`) hosting:
- Left Pane (`WebView2 #1`): Astrologer Lite Studio (`http://127.0.0.1:<port>`)
- Right Pane (`WebView2 #2`): Built-in Mini-Browser Explorer (`https://gemini.google.com/app`)
  sharing persistent user session data (`data/webview_profile`) so Google/Gemini
  works both in Guest mode and Persistent Signed-In mode, with 1-click race-free
  prompt injection + auto-send and 1-click response capture into the person's archive.
"""

from __future__ import annotations

from ctypes import windll
from datetime import datetime
import json
import os
import socket
import sys
import threading
import time
import urllib.request
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from backend.paths import BUNDLE_DIR, USER_DATA_DIR  # noqa: E402

STORAGE_DIR = USER_DATA_DIR / "webview_profile"
STORAGE_DIR.mkdir(parents=True, exist_ok=True)

# Under pythonw.exe / frozen --windowed on Windows, stdout/stderr are None; bind them before importing uvicorn
_LOG_PATH = USER_DATA_DIR / "desktop.log"
if sys.stdout is None:
    sys.stdout = open(_LOG_PATH, "a", encoding="utf-8")
if sys.stderr is None:
    sys.stderr = sys.stdout

try:
    import clr
except Exception:
    os.environ["PYTHONNET_RUNTIME"] = "coreclr"
    import clr

from webview.util import interop_dll_path  # noqa: E402

for _arch in ("win-arm64", "win-x64", "win-x86"):
    _dll_dir = interop_dll_path(_arch)
    if os.path.isdir(_dll_dir):
        os.environ["Path"] = _dll_dir + ";" + os.environ.get("Path", "")

clr.AddReference("System")
clr.AddReference("System.Drawing")
clr.AddReference("System.Windows.Forms")
clr.AddReference("System.Threading")
clr.AddReference(interop_dll_path("Microsoft.Web.WebView2.Core.dll"))
clr.AddReference(interop_dll_path("Microsoft.Web.WebView2.WinForms.dll"))

import System.Windows.Forms as WinForms  # noqa: E402
from System import Uri  # noqa: E402
from System.Drawing import Bitmap, Color, Font, FontStyle, Icon, Size  # noqa: E402
from System.Threading import ApartmentState, Thread, ThreadStart  # noqa: E402
from Microsoft.Web.WebView2.WinForms import (  # noqa: E402
    CoreWebView2CreationProperties,
    WebView2,
)

import uvicorn  # noqa: E402

from backend.desktop_bridge import AI_TARGET_URLS, desktop_bridge  # noqa: E402
from backend.schemas import SaveReadingRequest  # noqa: E402
from backend.services.explorer import save_reading  # noqa: E402

BROWSER_ARGS = (
    "--disable-blink-features=AutomationControlled "
    "--disable-features=ElasticOverscroll"
)


def find_free_port(preferred: int = 8765) -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        if s.connect_ex(("127.0.0.1", preferred)) != 0:
            return preferred
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def wait_for_server(url: str, timeout_sec: float = 12.0) -> bool:
    deadline = time.time() + timeout_sec
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1.0) as resp:
                if resp.status == 200:
                    return True
        except Exception:
            time.sleep(0.15)
    return False


def run_api_server(port: int) -> None:
    from backend.main import app

    config = uvicorn.Config(
        app=app,
        host="127.0.0.1",
        port=port,
        log_level="warning",
        log_config=None,
    )
    server = uvicorn.Server(config)
    server.run()


def _build_injection_js(prompt_text: str, auto_send: bool, job_id: int) -> str:
    prompt_json = json.dumps(prompt_text)
    auto_send_js = "true" if auto_send else "false"
    return f"""
(function() {{
  if (window.__astroLastInjectedJob === {job_id}) return;
  const TEXT = {prompt_json};
  const AUTO_SEND = {auto_send_js};
  let attempts = 0;

  function isVisible(el) {{
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 30 && r.height > 10;
  }}

  function findEditor() {{
    const selectors = [
      'rich-textarea div.ql-editor[contenteditable="true"]',
      'div.ql-editor[contenteditable="true"]',
      'div[contenteditable="true"][role="textbox"]',
      '#prompt-textarea',
      'div.ProseMirror[contenteditable="true"]',
      'textarea'
    ];
    for (const sel of selectors) {{
      const nodes = document.querySelectorAll(sel);
      for (const el of nodes) {{
        if (isVisible(el)) return el;
      }}
    }}
    return null;
  }}

  function findSendButton() {{
    const btnSelectors = [
      'button.send-button',
      '.send-button-container button',
      'button[aria-label*="Send"]',
      'button[aria-label*="Gönder"]',
      'button[aria-label*="Envoyer"]',
      'button[data-testid="send-button"]',
      'button[mattooltip*="Send"]',
      'button[mattooltip*="Gönder"]'
    ];
    for (const sel of btnSelectors) {{
      const nodes = document.querySelectorAll(sel);
      for (const btn of nodes) {{
        if (
          isVisible(btn) &&
          !btn.disabled &&
          btn.getAttribute('aria-disabled') !== 'true'
        ) {{
          return btn;
        }}
      }}
    }}
    return null;
  }}

  function fillEditor(editor) {{
    editor.focus();
    if (editor.tagName === 'TEXTAREA' || editor.tagName === 'INPUT') {{
      const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set;
      if (nativeSetter) nativeSetter.call(editor, TEXT);
      else editor.value = TEXT;
      editor.dispatchEvent(new Event('input', {{ bubbles: true }}));
      return true;
    }}

    // Method 1: Simulated paste via DataTransfer (works great with Quill on gemini.google.com)
    try {{
      editor.innerHTML = '<p><br></p>';
      editor.focus();
      const dt = new DataTransfer();
      dt.setData('text/plain', TEXT);
      const pasteEvt = new ClipboardEvent('paste', {{
        clipboardData: dt,
        bubbles: true,
        cancelable: true
      }});
      editor.dispatchEvent(pasteEvt);
    }} catch (e) {{}}

    // Method 2: execCommand('insertText') if paste event was not handled by Quill
    if ((editor.innerText || '').trim().length < Math.min(30, TEXT.length)) {{
      try {{
        editor.focus();
        const sel = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(editor);
        sel.removeAllRanges();
        sel.addRange(range);
        document.execCommand('insertText', false, TEXT);
      }} catch (e) {{}}
    }}

    // Method 3: Explicit paragraph DOM fallback + InputEvent
    if ((editor.innerText || '').trim().length < Math.min(30, TEXT.length)) {{
      editor.innerHTML = '';
      for (const line of TEXT.split('\\n')) {{
        const p = document.createElement('p');
        if (line) p.textContent = line;
        else p.appendChild(document.createElement('br'));
        editor.appendChild(p);
      }}
      editor.dispatchEvent(new InputEvent('input', {{
        bubbles: true,
        inputType: 'insertFromPaste',
        data: TEXT
      }}));
    }}

    return (editor.innerText || '').trim().length >= Math.min(20, TEXT.length);
  }}

  function pollAndClickSend(sendTry) {{
    const sendBtn = findSendButton();
    if (sendBtn) {{
      sendBtn.click();
      return;
    }}
    if (sendTry < 14) {{
      setTimeout(function() {{ pollAndClickSend(sendTry + 1); }}, 250);
    }} else {{
      const ed = findEditor();
      if (ed) {{
        ed.dispatchEvent(new KeyboardEvent('keydown', {{
          key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true
        }}));
      }}
    }}
  }}

  function tryInject() {{
    const editor = findEditor();
    if (!editor) {{
      attempts += 1;
      if (attempts < 40) setTimeout(tryInject, 300);
      return;
    }}

    const filled = fillEditor(editor);
    if (!filled && attempts < 20) {{
      attempts += 1;
      setTimeout(tryInject, 350);
      return;
    }}

    window.__astroLastInjectedJob = {job_id};
    if (window.chrome && window.chrome.webview) {{
      window.chrome.webview.postMessage(JSON.stringify({{
        type: 'INJECTION_DONE',
        jobId: {job_id},
        chars: (editor.innerText || editor.value || '').length
      }}));
    }}

    if (AUTO_SEND) {{
      setTimeout(function() {{ pollAndClickSend(0); }}, 350);
    }}
  }}

  tryInject();
}})();
"""


CAPTURE_RESPONSE_JS = """
(function() {
  try {
    let text = '';
    const sel = window.getSelection ? window.getSelection().toString().trim() : '';
    if (sel && sel.length > 20) {
      text = sel;
    } else {
      const candidates = document.querySelectorAll(
        'model-response message-content, model-response .markdown, [data-message-author-role="assistant"], .font-claude-message, message-content'
      );
      if (candidates && candidates.length > 0) {
        const last = candidates[candidates.length - 1];
        text = (last.innerText || last.textContent || '').trim();
      }
    }
    if (window.chrome && window.chrome.webview) {
      window.chrome.webview.postMessage(JSON.stringify({
        type: 'CAPTURED_AI_RESPONSE',
        text: text,
        url: window.location.href,
        title: document.title || 'AI Yorumu'
      }));
    }
  } catch (e) {
    if (window.chrome && window.chrome.webview) {
      window.chrome.webview.postMessage(JSON.stringify({
        type: 'CAPTURED_AI_ERROR',
        error: String(e)
      }));
    }
  }
})();
"""


class AstrologerStudioForm:
    """Native Dual-WebView2 Desktop Window with Collapsible AI Mini-Browser Explorer."""

    def __init__(self, app_url: str) -> None:
        self.app_url = app_url
        self.app_ready = False
        self.ai_ready = False
        self.ai_initial_loaded = False
        self.ai_navigating = False
        self.ai_loaded_url = ""
        self.next_job_id = 1
        self.pending_injection: dict | None = None
        self.last_prompt_cache: dict | None = None

        self.form = WinForms.Form()
        self.form.Text = "Astrologer — Riffs & Rivets"
        self.form.Width = 1520
        self.form.Height = 920
        self.form.MinimumSize = Size(980, 640)
        self.form.StartPosition = WinForms.FormStartPosition.CenterScreen
        self.form.BackColor = Color.FromArgb(255, 11, 16, 32)
        ico_path = BUNDLE_DIR / "data" / "astrologer.ico"
        logo_path = BUNDLE_DIR / "data" / "astrologer-icon.png"
        if ico_path.is_file():
            try:
                self.form.Icon = Icon(str(ico_path))
            except Exception:
                pass
        elif logo_path.is_file():
            try:
                with Bitmap(str(logo_path)) as raw_bmp:
                    icon_bmp = Bitmap(raw_bmp, Size(64, 64))
                    self.form.Icon = Icon.FromHandle(icon_bmp.GetHicon())
            except Exception:
                pass
        elif getattr(sys, "frozen", False):
            try:
                self.form.Icon = Icon.ExtractAssociatedIcon(sys.executable)
            except Exception:
                pass

        # SplitContainer: Panel1 = Astrologer Lite App, Panel2 = Built-in AI Explorer
        self.split = WinForms.SplitContainer()
        self.split.Size = Size(1500, 880)
        self.split.Dock = WinForms.DockStyle.Fill
        self.split.Orientation = WinForms.Orientation.Vertical
        self.split.SplitterWidth = 6
        self.split.BackColor = Color.FromArgb(255, 30, 41, 59)
        self.split.Panel2Collapsed = True
        self.form.Controls.Add(self.split)

        # --- Left Pane: Astrologer Lite WebView2 ---
        self.app_webview = self._create_webview()
        self.app_webview.CoreWebView2InitializationCompleted += self._on_app_webview_ready
        self.split.Panel1.Controls.Add(self.app_webview)

        # --- Right Pane: Explorer Toolbar + AI Browser WebView2 ---
        self.toolbar = WinForms.Panel()
        self.toolbar.Dock = WinForms.DockStyle.Top
        self.toolbar.Height = 42
        self.toolbar.BackColor = Color.FromArgb(255, 15, 23, 42)
        self.toolbar.Padding = WinForms.Padding(6, 6, 6, 6)

        self.ai_webview = self._create_webview()
        self.ai_webview.CoreWebView2InitializationCompleted += self._on_ai_webview_ready
        self.ai_webview.NavigationStarting += self._on_ai_nav_starting
        self.ai_webview.NavigationCompleted += self._on_ai_nav_completed

        self.split.Panel2.Controls.Add(self.ai_webview)
        self.split.Panel2.Controls.Add(self.toolbar)

        self._build_explorer_toolbar()

        # Start async WebView2 initialization
        self.app_webview.EnsureCoreWebView2Async(None)
        self.ai_webview.EnsureCoreWebView2Async(None)

        # UI STA Timer polling `desktop_bridge` commands every 100ms
        self.timer = WinForms.Timer()
        self.timer.Interval = 100
        self.timer.Tick += self._on_timer_tick
        self.timer.Start()

    def _create_webview(self) -> WebView2:
        wv = WebView2()
        props = CoreWebView2CreationProperties()
        props.UserDataFolder = str(STORAGE_DIR)
        props.AdditionalBrowserArguments = BROWSER_ARGS
        wv.CreationProperties = props
        wv.Dock = WinForms.DockStyle.Fill
        wv.DefaultBackgroundColor = Color.FromArgb(255, 11, 16, 32)
        return wv

    def _make_btn(self, text: str, width: int, bg_rgb=(30, 41, 59), fg_rgb=(226, 232, 240)) -> WinForms.Button:
        btn = WinForms.Button()
        btn.Text = text
        btn.Width = width
        btn.Height = 29
        btn.FlatStyle = WinForms.FlatStyle.Flat
        btn.FlatAppearance.BorderColor = Color.FromArgb(255, 51, 65, 85)
        btn.FlatAppearance.BorderSize = 1
        btn.BackColor = Color.FromArgb(255, *bg_rgb)
        btn.ForeColor = Color.FromArgb(255, *fg_rgb)
        btn.Font = Font("Segoe UI", 8.5, FontStyle.Regular)
        btn.Cursor = WinForms.Cursors.Hand
        return btn

    def _build_explorer_toolbar(self) -> None:
        left_flow = WinForms.FlowLayoutPanel()
        left_flow.Dock = WinForms.DockStyle.Left
        left_flow.AutoSize = True
        left_flow.WrapContents = False
        left_flow.BackColor = Color.Transparent

        self.btn_back_to_split = self._make_btn("⇔ Yan Yana", 82, bg_rgb=(30, 58, 138), fg_rgb=(219, 234, 254))
        self.btn_back_to_split.Click += self._on_click_split

        self.btn_full_browser = self._make_btn("⛶ Tam", 58)
        self.btn_full_browser.Click += self._on_click_full_browser

        self.btn_hide_browser = self._make_btn("✕", 30, bg_rgb=(69, 10, 10), fg_rgb=(254, 202, 202))
        self.btn_hide_browser.Click += self._on_click_hide

        self.btn_nav_back = self._make_btn("←", 28)
        self.btn_nav_back.Click += self._on_click_nav_back

        self.btn_nav_fwd = self._make_btn("→", 28)
        self.btn_nav_fwd.Click += self._on_click_nav_fwd

        self.btn_reload = self._make_btn("↻", 28)
        self.btn_reload.Click += self._on_click_reload

        self.btn_gemini = self._make_btn("Gemini", 58, bg_rgb=(49, 46, 129), fg_rgb=(224, 231, 255))
        self.btn_gemini.Click += self._on_click_go_gemini

        for ctrl in (
            self.btn_back_to_split,
            self.btn_full_browser,
            self.btn_hide_browser,
            self.btn_nav_back,
            self.btn_nav_fwd,
            self.btn_reload,
            self.btn_gemini,
        ):
            left_flow.Controls.Add(ctrl)

        right_flow = WinForms.FlowLayoutPanel()
        right_flow.Dock = WinForms.DockStyle.Right
        right_flow.AutoSize = True
        right_flow.WrapContents = False
        right_flow.BackColor = Color.Transparent

        self.btn_go = self._make_btn("Git", 38)
        self.btn_go.Click += self._on_click_go_url

        self.btn_reinject = self._make_btn(
            "📋 Promptu Gönder", 122, bg_rgb=(88, 28, 135), fg_rgb=(243, 232, 255)
        )
        self.btn_reinject.Click += self._on_click_reinject

        self.btn_save_reading = self._make_btn(
            "💾 Yorumu Kaydet", 126, bg_rgb=(6, 78, 59), fg_rgb=(209, 250, 229)
        )
        self.btn_save_reading.Click += self._on_click_save_reading

        right_flow.Controls.Add(self.btn_go)
        right_flow.Controls.Add(self.btn_reinject)
        right_flow.Controls.Add(self.btn_save_reading)

        url_host = WinForms.Panel()
        url_host.Dock = WinForms.DockStyle.Fill
        url_host.Padding = WinForms.Padding(4, 2, 4, 2)

        self.url_box = WinForms.TextBox()
        self.url_box.Dock = WinForms.DockStyle.Fill
        self.url_box.Text = AI_TARGET_URLS["gemini"]
        self.url_box.BackColor = Color.FromArgb(255, 2, 6, 23)
        self.url_box.ForeColor = Color.FromArgb(255, 226, 232, 240)
        self.url_box.BorderStyle = WinForms.BorderStyle.FixedSingle
        self.url_box.Font = Font("Consolas", 9.25, FontStyle.Regular)
        self.url_box.KeyDown += self._on_url_keydown
        url_host.Controls.Add(self.url_box)

        self.toolbar.Controls.Add(url_host)
        self.toolbar.Controls.Add(right_flow)
        self.toolbar.Controls.Add(left_flow)

    # --- WebView2 Lifecycle Handlers ---

    def _on_app_webview_ready(self, sender, args) -> None:
        if not args.IsSuccess:
            return
        self.app_ready = True
        cwv = sender.CoreWebView2
        cwv.Settings.AreDefaultContextMenusEnabled = True
        cwv.Settings.AreBrowserAcceleratorKeysEnabled = True
        cwv.Settings.IsZoomControlEnabled = True
        cwv.AddScriptToExecuteOnDocumentCreatedAsync("window.__ASTRO_DESKTOP__ = true;")
        cwv.NewWindowRequested += self._on_app_new_window
        sender.Source = Uri(self.app_url)

    def _on_app_new_window(self, sender, args) -> None:
        target_uri = str(args.get_Uri())
        args.set_Handled(True)
        self._set_layout("split", auto_load=False)
        self._navigate_ai(target_uri)

    def _on_ai_webview_ready(self, sender, args) -> None:
        if not args.IsSuccess:
            return
        self.ai_ready = True
        cwv = sender.CoreWebView2
        cwv.Settings.AreDefaultContextMenusEnabled = True
        cwv.Settings.AreBrowserAcceleratorKeysEnabled = True
        cwv.Settings.IsZoomControlEnabled = True
        cwv.Settings.IsStatusBarEnabled = True
        ua = str(cwv.Settings.UserAgent or "")
        if "WebView2" in ua:
            cwv.Settings.UserAgent = ua.replace("WebView2", "").strip()
        cwv.SourceChanged += self._on_ai_source_changed
        cwv.WebMessageReceived += self._on_ai_web_message

    def _on_ai_source_changed(self, sender, args) -> None:
        try:
            current = str(self.ai_webview.Source.ToString()) if self.ai_webview.Source else ""
            if current:
                self.url_box.Text = current
                desktop_bridge.update_ui_state(current_url=current)
        except Exception:
            pass

    def _on_ai_nav_starting(self, sender, args) -> None:
        self.ai_navigating = True

    def _on_ai_nav_completed(self, sender, args) -> None:
        self.ai_navigating = False
        try:
            if self.ai_webview.Source is not None:
                self.ai_loaded_url = str(self.ai_webview.Source.ToString())
        except Exception:
            pass

        if self.pending_injection is not None and self.ai_ready:
            job = self.pending_injection
            if time.time() - job["created_at"] > 30.0:
                self.pending_injection = None
                return
            js_code = _build_injection_js(job["prompt"], job["auto_send"], job["job_id"])
            self.ai_webview.CoreWebView2.ExecuteScriptAsync(js_code)

    def _on_ai_web_message(self, sender, args) -> None:
        try:
            raw = args.TryGetWebMessageAsString()
            data = json.loads(raw)
            msg_type = data.get("type")
            if msg_type == "INJECTION_DONE":
                done_id = data.get("jobId")
                if self.pending_injection and self.pending_injection.get("job_id") == done_id:
                    self.pending_injection = None
                return

            if msg_type == "CAPTURED_AI_RESPONSE":
                text = (data.get("text") or "").strip()
                if not text:
                    try:
                        if WinForms.Clipboard.ContainsText():
                            text = str(WinForms.Clipboard.GetText() or "").strip()
                    except Exception:
                        pass
                if not text:
                    self._notify_app_toast("Kaydedilecek yanıt bulunamadı (metni seçip tekrar deneyin).", "error")
                    return

                ctx = desktop_bridge.get_context()
                profile_name = ctx["profile_name"] or "Genel"
                focus_mode = ctx["focus_mode"] or "general"
                lang = ctx["lang"] or "tr"
                source_url = data.get("url") or ""
                source_ai = "ChatGPT" if "chatgpt" in source_url else ("Claude" if "claude" in source_url else "Gemini")
                stamp = datetime.now().strftime("%d.%m.%Y %H:%M")
                title = f"{source_ai} Yorumu ({focus_mode}) — {stamp}"

                saved = save_reading(
                    SaveReadingRequest(
                        profile_name=profile_name,
                        title=title,
                        content_markdown=text,
                        focus_mode=focus_mode,
                        lang=lang,  # type: ignore[arg-type]
                        source_ai=source_ai,
                        prompt_used=ctx["prompt_used"],
                    )
                )
                desktop_bridge.update_ui_state(
                    last_saved_reading_id=saved.id,
                    last_capture_status="saved",
                )
                self._notify_app_archive_updated(saved.id, profile_name)
        except Exception as exc:
            desktop_bridge.update_ui_state(last_capture_status=f"error: {exc}")

    def _notify_app_archive_updated(self, reading_id: str, profile_name: str) -> None:
        if not self.app_ready:
            return
        payload = json.dumps({"readingId": reading_id, "profileName": profile_name})
        js = f"window.dispatchEvent(new CustomEvent('astro-archive-updated', {{ detail: {payload} }}));"
        self.app_webview.CoreWebView2.ExecuteScriptAsync(js)

    def _notify_app_toast(self, message: str, kind: str = "info") -> None:
        if not self.app_ready:
            return
        payload = json.dumps({"message": message, "kind": kind})
        js = f"window.dispatchEvent(new CustomEvent('astro-desktop-toast', {{ detail: {payload} }}));"
        self.app_webview.CoreWebView2.ExecuteScriptAsync(js)

    # --- Layout & Navigation Helpers ---

    def _ensure_ai_loaded(self, target_url: str | None = None) -> None:
        if not self.ai_initial_loaded:
            self._navigate_ai(target_url or AI_TARGET_URLS["gemini"])
        elif target_url:
            self._navigate_ai(target_url)

    def _navigate_ai(self, url: str) -> None:
        cleaned = (url or "").strip()
        if not cleaned:
            return
        if not cleaned.startswith(("http://", "https://")):
            cleaned = "https://" + cleaned
        self.ai_initial_loaded = True
        self.ai_navigating = True
        self.url_box.Text = cleaned
        try:
            self.ai_webview.Source = Uri(cleaned)
            desktop_bridge.update_ui_state(current_url=cleaned)
        except Exception:
            self.ai_navigating = False

    def _set_layout(self, mode: str, auto_load: bool = True) -> None:
        if mode == "hide" or mode == "app_only":
            self.split.Panel1Collapsed = False
            self.split.Panel2Collapsed = True
            desktop_bridge.update_ui_state(browser_visible=False, layout_mode="app_only")
        elif mode == "browser_full" or mode == "show_full":
            if auto_load:
                self._ensure_ai_loaded()
            self.split.Panel2Collapsed = False
            self.split.Panel1Collapsed = True
            desktop_bridge.update_ui_state(browser_visible=True, layout_mode="browser_full")
        else:
            if auto_load:
                self._ensure_ai_loaded()
            was_collapsed = self.split.Panel2Collapsed or self.split.Panel1Collapsed
            self.split.Panel1Collapsed = False
            self.split.Panel2Collapsed = False
            total_w = int(self.split.Width)
            if total_w >= 860:
                try:
                    self.split.Panel1MinSize = 380
                    self.split.Panel2MinSize = 340
                    if was_collapsed:
                        target = int(total_w * 0.52)
                        clamped = max(390, min(target, total_w - 350))
                        self.split.SplitterDistance = clamped
                except Exception:
                    pass
            desktop_bridge.update_ui_state(browser_visible=True, layout_mode="split")

    def _handle_inject_prompt(self, payload: dict) -> None:
        prompt = str(payload.get("prompt") or "")
        auto_send = bool(payload.get("auto_send", True))
        target_url = str(payload.get("target_url") or AI_TARGET_URLS["gemini"])

        if prompt:
            try:
                WinForms.Clipboard.SetText(prompt)
            except Exception:
                pass

        job_id = self.next_job_id
        self.next_job_id += 1
        job = {
            "job_id": job_id,
            "prompt": prompt,
            "auto_send": auto_send,
            "target_url": target_url,
            "created_at": time.time(),
        }
        self.last_prompt_cache = job

        # Expand right panel WITHOUT triggering premature navigation before we check state
        if self.split.Panel2Collapsed:
            self._set_layout("split", auto_load=False)

        target_host = "gemini.google.com"
        if "chatgpt.com" in target_url:
            target_host = "chatgpt.com"
        elif "claude.ai" in target_url:
            target_host = "claude.ai"

        already_loaded_on_target = (
            self.ai_ready
            and self.ai_initial_loaded
            and (not self.ai_navigating)
            and (target_host in self.ai_loaded_url)
        )

        if already_loaded_on_target:
            self.pending_injection = job
            js_code = _build_injection_js(prompt, auto_send, job_id)
            self.ai_webview.CoreWebView2.ExecuteScriptAsync(js_code)
        else:
            self.pending_injection = job
            if not (self.ai_navigating and target_host in self.url_box.Text):
                self._navigate_ai(target_url)

    # --- Toolbar Event Handlers ---

    def _on_click_split(self, sender, e) -> None:
        self._set_layout("split")

    def _on_click_full_browser(self, sender, e) -> None:
        self._set_layout("browser_full")

    def _on_click_hide(self, sender, e) -> None:
        self._set_layout("app_only")

    def _on_click_nav_back(self, sender, e) -> None:
        if self.ai_ready and self.ai_webview.CoreWebView2.CanGoBack:
            self.ai_webview.CoreWebView2.GoBack()

    def _on_click_nav_fwd(self, sender, e) -> None:
        if self.ai_ready and self.ai_webview.CoreWebView2.CanGoForward:
            self.ai_webview.CoreWebView2.GoForward()

    def _on_click_reload(self, sender, e) -> None:
        if self.ai_ready:
            self.ai_webview.CoreWebView2.Reload()

    def _on_click_go_gemini(self, sender, e) -> None:
        self._navigate_ai(AI_TARGET_URLS["gemini"])

    def _on_click_go_url(self, sender, e) -> None:
        self._navigate_ai(self.url_box.Text)

    def _on_url_keydown(self, sender, e) -> None:
        if e.KeyCode == WinForms.Keys.Enter:
            e.SuppressKeyPress = True
            self._navigate_ai(self.url_box.Text)

    def _on_click_reinject(self, sender, e) -> None:
        ctx = desktop_bridge.get_context()
        prompt = ""
        auto_send = True
        if self.last_prompt_cache and self.last_prompt_cache.get("prompt"):
            prompt = str(self.last_prompt_cache["prompt"])
            auto_send = bool(self.last_prompt_cache.get("auto_send", True))
        elif ctx.get("prompt_used"):
            prompt = ctx["prompt_used"]
        else:
            try:
                if WinForms.Clipboard.ContainsText():
                    prompt = str(WinForms.Clipboard.GetText() or "")
            except Exception:
                pass
        if prompt and self.ai_ready:
            job_id = self.next_job_id
            self.next_job_id += 1
            js_code = _build_injection_js(prompt, auto_send, job_id)
            self.ai_webview.CoreWebView2.ExecuteScriptAsync(js_code)

    def _on_click_save_reading(self, sender, e) -> None:
        if self.ai_ready:
            self.ai_webview.CoreWebView2.ExecuteScriptAsync(CAPTURE_RESPONSE_JS)

    # --- Poll Desktop Bridge Queue on STA UI Thread ---

    def _on_timer_tick(self, sender, e) -> None:
        commands = desktop_bridge.drain_commands()
        for cmd in commands:
            kind = cmd.kind
            p = cmd.payload
            if kind == "inject_prompt":
                self._handle_inject_prompt(p)
            elif kind == "show_split":
                self._set_layout("split")
            elif kind == "show_full":
                self._set_layout("browser_full")
            elif kind == "hide":
                self._set_layout("app_only")
            elif kind == "toggle":
                self._set_layout("app_only" if not self.split.Panel2Collapsed else "split")
            elif kind == "navigate":
                self._set_layout("split" if self.split.Panel2Collapsed else desktop_bridge.layout_mode, auto_load=False)
                if p.get("url"):
                    self._navigate_ai(str(p["url"]))
            elif kind == "back":
                self._on_click_nav_back(None, None)
            elif kind == "forward":
                self._on_click_nav_fwd(None, None)
            elif kind == "reload":
                self._on_click_reload(None, None)
            elif kind == "capture_last_response":
                self._on_click_save_reading(None, None)


def _run_self_test(out_path: str) -> int:
    """Headless end-to-end verification for the frozen PyInstaller executable."""
    try:
        port = find_free_port(18865)
        base_url = f"http://127.0.0.1:{port}"
        server_thread = threading.Thread(target=run_api_server, args=(port,), daemon=True)
        server_thread.start()
        if not wait_for_server(f"{base_url}/api/health", timeout_sec=15.0):
            Path(out_path).write_text("FAIL: server did not start", encoding="utf-8")
            return 1

        with urllib.request.urlopen(f"{base_url}/api/cities?q=saint%20louis%20senegal") as r:
            cities = json.loads(r.read().decode("utf-8"))
        assert len(cities) > 0 and cities[0]["country_code"] == "SN"

        sample_birth = {
            "name": "Defne Yıldız",
            "date": "1994-05-15",
            "time": "14:30",
            "location_name": "İstanbul, Türkiye",
            "latitude": 41.013889,
            "longitude": 28.949722,
            "timezone": "Europe/Istanbul",
            "house_system": "P",
            "true_node": False,
            "lang": "tr",
        }
        req = urllib.request.Request(
            f"{base_url}/api/chart/natal",
            data=json.dumps(sample_birth).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req) as r:
            natal = json.loads(r.read().decode("utf-8"))
        assert len(natal["planets"]) >= 12 and len(natal["fixed_stars"]) >= 1

        ui_err: list[str] = []

        def check_winforms() -> None:
            try:
                props = CoreWebView2CreationProperties()
                props.UserDataFolder = str(STORAGE_DIR)
                ic = Icon(str(BUNDLE_DIR / "data" / "astrologer.ico"))
                assert ic is not None
                ic.Dispose()
            except Exception as exc:
                ui_err.append(repr(exc))

        t = Thread(ThreadStart(check_winforms))
        t.SetApartmentState(ApartmentState.STA)
        t.Start()
        t.Join(4000)
        if ui_err:
            Path(out_path).write_text(f"FAIL UI: {ui_err}", encoding="utf-8")
            return 2

        Path(out_path).write_text(
            f"SELF_TEST_OK | ASC={natal['ascendant']['sign_tr']} {natal['ascendant']['formatted_deg']} | BUNDLE={BUNDLE_DIR}",
            encoding="utf-8",
        )
        return 0
    except Exception as exc:
        Path(out_path).write_text(f"FAIL: {exc!r}", encoding="utf-8")
        return 3


def main() -> None:
    if "--self-test" in sys.argv:
        idx = sys.argv.index("--self-test")
        report_file = sys.argv[idx + 1] if idx + 1 < len(sys.argv) else str(USER_DATA_DIR / "selftest.txt")
        os._exit(_run_self_test(report_file))

    desktop_bridge.activate_desktop_shell()

    port = find_free_port(8765)
    base_url = f"http://127.0.0.1:{port}"

    server_thread = threading.Thread(target=run_api_server, args=(port,), daemon=True)
    server_thread.start()

    if not wait_for_server(f"{base_url}/api/health"):
        print("HATA: Yerel Swiss Ephemeris sunucusu başlatılamadı.", file=sys.stderr)
        sys.exit(1)

    try:
        windll.shcore.SetProcessDpiAwareness(2)
    except Exception:
        try:
            windll.user32.SetProcessDPIAware()
        except Exception:
            pass

    def run_sta_ui() -> None:
        WinForms.Application.EnableVisualStyles()
        WinForms.Application.SetCompatibleTextRenderingDefault(False)
        studio = AstrologerStudioForm(base_url)
        WinForms.Application.Run(studio.form)

    ui_thread = Thread(ThreadStart(run_sta_ui))
    ui_thread.SetApartmentState(ApartmentState.STA)
    ui_thread.Start()
    while ui_thread.IsAlive:
        ui_thread.Join(400)


if __name__ == "__main__":
    main()
