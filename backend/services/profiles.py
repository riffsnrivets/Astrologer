"""JSON file-backed CRUD repository for saved birth chart profiles."""

from __future__ import annotations

import json
import os
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional

from backend.paths import BUNDLE_DIR, USER_DATA_DIR
from backend.schemas import BirthDataInput, SavedProfile
from backend.services.astro_file_io import decode_as_bytes, parse_astrolog_as_content

PROFILES_DIR = USER_DATA_DIR / "profiles"
PROFILES_PATH = PROFILES_DIR / "profiles.json"
SAMPLE_CHARTS_DIR = BUNDLE_DIR / "data" / "sample_charts"
SAMPLE_SEEDS = (
    ("sample-clara-bennett", "Clara_Bennett.as", "Sample female chart (Clara_Bennett.as)"),
    ("sample-ethan-walker", "Ethan_Walker.as", "Sample male chart (Ethan_Walker.as)"),
)

_LOCK = threading.Lock()


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def _write_profiles_unlocked(profiles: List[SavedProfile]) -> None:
    PROFILES_DIR.mkdir(parents=True, exist_ok=True)
    payload = [p.model_dump(mode="json") for p in profiles]
    tmp_path = PROFILES_DIR / f".profiles.{uuid.uuid4().hex}.tmp"
    with tmp_path.open("w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    os.replace(tmp_path, PROFILES_PATH)


def _seed_initial_profiles() -> List[SavedProfile]:
    profiles: List[SavedProfile] = []
    now = _utc_now_iso()
    for seed_id, filename, note_text in SAMPLE_SEEDS:
        seed_path = SAMPLE_CHARTS_DIR / filename
        if seed_path.is_file():
            try:
                content = decode_as_bytes(seed_path.read_bytes())
                birth = parse_astrolog_as_content(content)
                profiles.append(
                    SavedProfile(
                        id=seed_id,
                        birth_data=birth,
                        notes=note_text,
                        created_at=now,
                        updated_at=now,
                    )
                )
            except Exception:
                continue
    _write_profiles_unlocked(profiles)
    return profiles


def _load_profiles_unlocked() -> List[SavedProfile]:
    if not PROFILES_PATH.exists():
        return _seed_initial_profiles()
    with PROFILES_PATH.open("r", encoding="utf-8") as f:
        raw = json.load(f)
    return [SavedProfile.model_validate(item) for item in raw]


def list_profiles() -> List[SavedProfile]:
    """Return all saved profiles ordered by most recently updated first."""
    with _LOCK:
        profiles = _load_profiles_unlocked()
    return sorted(profiles, key=lambda p: p.updated_at, reverse=True)


def get_profile(profile_id: str) -> Optional[SavedProfile]:
    """Return a single saved profile by ID, or None if not found."""
    with _LOCK:
        profiles = _load_profiles_unlocked()
    for profile in profiles:
        if profile.id == profile_id:
            return profile
    return None


def save_profile(
    birth_data: BirthDataInput,
    notes: str = "",
    profile_id: Optional[str] = None,
) -> SavedProfile:
    """Create or update a saved birth profile and persist to `profiles.json`."""
    with _LOCK:
        profiles = _load_profiles_unlocked()
        now = _utc_now_iso()

        if profile_id:
            for idx, existing in enumerate(profiles):
                if existing.id == profile_id:
                    updated = SavedProfile(
                        id=existing.id,
                        birth_data=birth_data,
                        notes=notes,
                        created_at=existing.created_at,
                        updated_at=now,
                    )
                    profiles[idx] = updated
                    _write_profiles_unlocked(profiles)
                    return updated

        new_id = profile_id.strip() if profile_id and profile_id.strip() else str(uuid.uuid4())
        created = SavedProfile(
            id=new_id,
            birth_data=birth_data,
            notes=notes,
            created_at=now,
            updated_at=now,
        )
        profiles.append(created)
        _write_profiles_unlocked(profiles)
        return created


def delete_profile(profile_id: str) -> bool:
    """Delete a saved profile by ID. Returns True if removed, False if not found."""
    with _LOCK:
        profiles = _load_profiles_unlocked()
        remaining = [p for p in profiles if p.id != profile_id]
        if len(remaining) == len(profiles):
            return False
        _write_profiles_unlocked(remaining)
        return True
