"""External Astrolog `.as` folder scanner and person-based AI reading archive."""

from __future__ import annotations

import json
import os
import re
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from backend.schemas import (
    ExternalChartFileItem,
    ExternalFolderScanResponse,
    SaveReadingRequest,
    SavedReadingDetail,
    SavedReadingItem,
)
from backend.paths import BUNDLE_DIR, USER_DATA_DIR, get_exe_dir
from backend.services.astro_file_io import decode_as_bytes, parse_astrolog_as_content
from backend.services.atlas import normalize_text

ARCHIVE_DIR = USER_DATA_DIR / "archive"
ARCHIVE_INDEX_PATH = ARCHIVE_DIR / "index.json"

_LOCK = threading.Lock()

_SKIP_FILENAMES = {"astrolog.as", "atlas.as", "timezone.as"}
_SKIP_HEADER_PREFIXES = ("@AD", "@AC", "@AZ", "@AL", "@AP")
_CHART_SWITCH_RE = re.compile(r"(?:^|\s)[/-]q[abc]\b", re.IGNORECASE | re.MULTILINE)
_MD_LINK_RE = re.compile(r"\[([^\]]+)\]\([^)]+\)")
_MD_DECOR_RE = re.compile(r"[#*_`>~]+")
_WS_RE = re.compile(r"\s+")


def resolve_default_chart_folder(folder_path: Optional[str] = None) -> Path:
    """Resolve the chart folder path, defaulting to bundled fictional `sample_charts`."""
    if folder_path and folder_path.strip():
        return Path(folder_path.strip()).expanduser()
    exe_samples = get_exe_dir() / "sample_charts"
    if exe_samples.is_dir():
        return exe_samples
    bundled_samples = BUNDLE_DIR / "data" / "sample_charts"
    if bundled_samples.is_dir():
        return bundled_samples
    return USER_DATA_DIR


def _is_skippable_system_as(path: Path, content: str) -> bool:
    if path.name.lower() in _SKIP_FILENAMES:
        return True
    first_non_empty = next((ln.strip() for ln in content.splitlines() if ln.strip()), "")
    if first_non_empty.upper().startswith(_SKIP_HEADER_PREFIXES):
        if not _CHART_SWITCH_RE.search(content):
            return True
    return False


def _collect_as_candidates(target_dir: Path) -> List[Path]:
    """Collect `.as` files in `target_dir` and 1 level of subdirectories."""
    candidates: List[Path] = []
    seen: set[Path] = set()
    try:
        entries = list(target_dir.iterdir())
    except OSError:
        return candidates

    for entry in entries:
        try:
            if entry.is_file() and entry.suffix.lower() == ".as":
                resolved = entry.resolve()
                if resolved not in seen:
                    seen.add(resolved)
                    candidates.append(entry)
            elif entry.is_dir():
                for sub in entry.iterdir():
                    if sub.is_file() and sub.suffix.lower() == ".as":
                        resolved = sub.resolve()
                        if resolved not in seen:
                            seen.add(resolved)
                            candidates.append(sub)
        except OSError:
            continue
    return candidates


def scan_external_chart_folder(folder_path: Optional[str] = None) -> ExternalFolderScanResponse:
    """Scan a directory (plus 1 subdirectory level) for Astrolog `.as` birth chart files."""
    target_dir = resolve_default_chart_folder(folder_path)
    resolved_str = str(target_dir)
    if not target_dir.exists() or not target_dir.is_dir():
        return ExternalFolderScanResponse(folder_path=resolved_str, exists=False, charts=[])

    charts: List[ExternalChartFileItem] = []
    for path in _collect_as_candidates(target_dir):
        if path.name.lower() in _SKIP_FILENAMES:
            continue
        try:
            content = decode_as_bytes(path.read_bytes())
            if _is_skippable_system_as(path, content):
                continue
            birth_data = parse_astrolog_as_content(content)
            if not birth_data.name or birth_data.name.strip() in ("Untitled Chart", "Adsız Harita"):
                birth_data = birth_data.model_copy(update={"name": path.stem})
            charts.append(
                ExternalChartFileItem(
                    name=birth_data.name,
                    filename=path.name,
                    path=str(path),
                    location_name=birth_data.location_name,
                    date=birth_data.date,
                    time=birth_data.time,
                    birth_data=birth_data,
                )
            )
        except Exception:
            # Malformed or non-chart `.as` files should never abort the folder scan.
            continue

    charts.sort(key=lambda item: (item.name.lower(), item.filename.lower()))
    return ExternalFolderScanResponse(folder_path=resolved_str, exists=True, charts=charts)


def _slugify_profile(profile_name: str) -> str:
    norm = normalize_text(profile_name)
    slug = re.sub(r"[^a-z0-9]+", "_", norm).strip("_")
    return slug or "untitled_profile"


def _make_preview_snippet(content_markdown: str, max_len: int = 160) -> str:
    text = _MD_LINK_RE.sub(r"\1", content_markdown)
    text = _MD_DECOR_RE.sub(" ", text)
    text = _WS_RE.sub(" ", text).strip()
    if len(text) <= max_len:
        return text
    cut = text[: max_len - 1].rstrip()
    return f"{cut}…"


def _atomic_write_text(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = path.parent / f".{path.name}.{uuid.uuid4().hex}.tmp"
    with tmp_path.open("w", encoding="utf-8") as f:
        f.write(text)
    os.replace(tmp_path, path)


def _load_index_unlocked() -> List[Dict[str, Any]]:
    if not ARCHIVE_INDEX_PATH.exists():
        return []
    with ARCHIVE_INDEX_PATH.open("r", encoding="utf-8") as f:
        data = json.load(f)
    return data if isinstance(data, list) else []


def _write_index_unlocked(records: List[Dict[str, Any]]) -> None:
    ARCHIVE_DIR.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(records, ensure_ascii=False, indent=2)
    _atomic_write_text(ARCHIVE_INDEX_PATH, payload)


def list_saved_readings(profile_name: Optional[str] = None) -> List[SavedReadingItem]:
    """List saved AI readings ordered newest first, optionally filtered by profile name."""
    with _LOCK:
        records = _load_index_unlocked()

    items = [SavedReadingItem.model_validate(rec) for rec in records]
    if profile_name and profile_name.strip():
        target_slug = _slugify_profile(profile_name)
        items = [item for item in items if item.profile_slug == target_slug]

    items.sort(key=lambda item: item.created_at, reverse=True)
    return items


def get_saved_reading(reading_id: str) -> Optional[SavedReadingDetail]:
    """Load a full saved AI reading (including markdown file content) by ID."""
    with _LOCK:
        records = _load_index_unlocked()

    target = next((rec for rec in records if rec.get("id") == reading_id), None)
    if target is None:
        return None

    md_path = ARCHIVE_DIR / target["profile_slug"] / target["filename"]
    content_markdown = md_path.read_text(encoding="utf-8") if md_path.exists() else ""

    return SavedReadingDetail(
        **SavedReadingItem.model_validate(target).model_dump(),
        content_markdown=content_markdown,
        prompt_used=target.get("prompt_used", ""),
    )


def save_reading(req: SaveReadingRequest) -> SavedReadingDetail:
    """Save an AI reading `.md` file to the person-based archive and update `index.json`."""
    now = datetime.now(timezone.utc).replace(microsecond=0)
    created_at = now.isoformat()
    short_id = uuid.uuid4().hex[:8]
    reading_id = f"{now.strftime('%Y%m%d_%H%M%S')}_{short_id}"
    filename = f"{reading_id}.md"
    profile_slug = _slugify_profile(req.profile_name)
    preview_snippet = _make_preview_snippet(req.content_markdown, max_len=160)

    item = SavedReadingItem(
        id=reading_id,
        profile_name=req.profile_name.strip() or "Untitled Chart",
        profile_slug=profile_slug,
        title=req.title.strip() or "AI Reading",
        focus_mode=req.focus_mode,
        lang=req.lang,
        source_ai=req.source_ai,
        created_at=created_at,
        filename=filename,
        preview_snippet=preview_snippet,
    )

    md_path = ARCHIVE_DIR / profile_slug / filename
    record = item.model_dump(mode="json")
    record["prompt_used"] = req.prompt_used

    with _LOCK:
        _atomic_write_text(md_path, req.content_markdown)
        records = _load_index_unlocked()
        records.append(record)
        _write_index_unlocked(records)

    return SavedReadingDetail(
        **item.model_dump(),
        content_markdown=req.content_markdown,
        prompt_used=req.prompt_used,
    )


def delete_reading(reading_id: str) -> bool:
    """Remove a saved AI reading from `index.json` and delete its `.md` file."""
    with _LOCK:
        records = _load_index_unlocked()
        target = next((rec for rec in records if rec.get("id") == reading_id), None)
        if target is None:
            return False

        remaining = [rec for rec in records if rec.get("id") != reading_id]
        _write_index_unlocked(remaining)

        md_path = ARCHIVE_DIR / target["profile_slug"] / target["filename"]
        if md_path.exists():
            md_path.unlink()
        profile_dir = md_path.parent
        if profile_dir.exists() and not any(profile_dir.iterdir()):
            profile_dir.rmdir()

    return True
