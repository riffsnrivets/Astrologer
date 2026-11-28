"""Astrolog `.as` file parser and exporter (`@AI800`, `@0103`, `/qb`, `/zi`).

Converts between Astrolog's coordinate/zone conventions (West=positive, East=negative)
and `BirthDataInput` (East=positive, West=negative).
"""

from __future__ import annotations

import re
from typing import Dict, List, Optional, Tuple

from backend.schemas import BirthDataInput
from backend.services.atlas import find_nearest_city

_MONTH_MAP: Dict[str, int] = {
    "jan": 1,
    "feb": 2,
    "mar": 3,
    "apr": 4,
    "may": 5,
    "jun": 6,
    "jul": 7,
    "aug": 8,
    "sep": 9,
    "oct": 10,
    "nov": 11,
    "dec": 12,
}

_MONTH_NAMES_EN = {
    1: "Jan",
    2: "Feb",
    3: "Mar",
    4: "Apr",
    5: "May",
    6: "Jun",
    7: "Jul",
    8: "Aug",
    9: "Sep",
    10: "Oct",
    11: "Nov",
    12: "Dec",
}

_NAMED_ZONES: Dict[str, float] = {
    "GMT": 0.0,
    "UTC": 0.0,
    "UT": 0.0,
    "Z": 0.0,
    "WET": 0.0,
    "CET": 1.0,
    "EET": 2.0,
    "TRT": 3.0,
    "EST": -5.0,
    "CST": -6.0,
    "MST": -7.0,
    "PST": -8.0,
    "AKST": -9.0,
    "HST": -10.0,
}

_HOUSE_SYSTEM_ALIASES: Dict[str, str] = {
    "p": "P",
    "placidus": "P",
    "0": "P",
    "w": "W",
    "whole": "W",
    "wholesign": "W",
    "14": "W",
    "k": "K",
    "koch": "K",
    "1": "K",
    "e": "E",
    "equal": "E",
    "2": "E",
    "r": "R",
    "regiomontanus": "R",
    "4": "R",
    "c": "C",
    "campanus": "C",
    "3": "C",
}

_TIME_RE = re.compile(r"^(\d{1,2}):(\d{2})(?::(\d{2}(?:\.\d+)?))?\s*(am|pm|a|p)?$", re.IGNORECASE)
_ZONE_EW_RE = re.compile(r"^(\d{1,2})(?::(\d{2}))?\s*([EWew])$")
_ZONE_SIGNED_RE = re.compile(r"^([+-])(\d{1,2})(?::(\d{2}))?$")
_COORD_COLON_RE = re.compile(
    r"^(\d{1,3}):(\d{1,2})(?::(\d{1,2}(?:\.\d+)?))?\s*([EWNSewns])$"
)
_COORD_ASTRO_RE = re.compile(
    r"^(\d{1,3})([EWNSewns])(\d{1,2})(?:[':](\d{1,2}(?:\.\d+)?))?\"?$"
)
_COORD_DEC_DIR_RE = re.compile(r"^(\d{1,3}(?:\.\d+)?)\s*([EWNSewns])$")


def decode_as_bytes(raw: bytes) -> str:
    """Decode `.as` file bytes supporting UTF-8 (with BOM) and Turkish Windows-1254."""
    if raw.startswith(b"\xef\xbb\xbf"):
        return raw.decode("utf-8-sig")
    try:
        return raw.decode("utf-8")
    except UnicodeDecodeError:
        return raw.decode("cp1254", errors="replace")


def _strip_comment_and_tokenize(line: str) -> List[str]:
    """Tokenize an Astrolog switch line, ignoring `;` comments outside double quotes."""
    tokens: List[str] = []
    current: List[str] = []
    in_quotes = False
    has_token = False

    for ch in line.strip():
        if ch == '"':
            in_quotes = not in_quotes
            has_token = True
            continue
        if ch == ";" and not in_quotes:
            break
        if ch.isspace() and not in_quotes:
            if has_token:
                tokens.append("".join(current))
                current.clear()
                has_token = False
        else:
            current.append(ch)
            has_token = True

    if has_token:
        tokens.append("".join(current))
    return tokens


def _parse_month(token: str) -> int:
    clean = token.strip().lower()
    if clean.isdigit():
        m = int(clean)
        if 1 <= m <= 12:
            return m
    prefix = clean[:3]
    if prefix in _MONTH_MAP:
        return _MONTH_MAP[prefix]
    raise ValueError(f"Geçersiz ay değeri: {token}")


def _parse_time_24h(token: str) -> str:
    m = _TIME_RE.match(token.strip())
    if not m:
        raise ValueError(f"Geçersiz saat formatı: {token}")
    hour = int(m.group(1))
    minute = int(m.group(2))
    ampm = m.group(4).lower() if m.group(4) else ""

    if ampm in ("am", "a"):
        if hour == 12:
            hour = 0
    elif ampm in ("pm", "p"):
        if hour != 12:
            hour += 12

    if not (0 <= hour <= 23 and 0 <= minute <= 59):
        raise ValueError(f"Geçersiz saat aralığı: {token}")
    return f"{hour:02d}:{minute:02d}"


def _parse_dst(token: str) -> Optional[float]:
    clean = token.strip().lower()
    if clean in ("st", "standard"):
        return 0.0
    if clean in ("dt", "dst", "daylight"):
        return 1.0
    if clean in ("autodetect", "auto"):
        return None
    if ":" in clean:
        sign = -1.0 if clean.startswith("-") else 1.0
        parts = clean.lstrip("+-").split(":")
        return sign * (int(parts[0]) + int(parts[1]) / 60.0)
    return float(clean)


def _parse_zone_east_pos(token: str) -> float:
    """Parse Astrolog zone (`0W`, `2:00E`, `8:00W`, `+3:00`) to East-positive hours."""
    raw = token.strip()
    upper = raw.upper()
    if upper in _NAMED_ZONES:
        return _NAMED_ZONES[upper]

    m_ew = _ZONE_EW_RE.match(raw)
    if m_ew:
        hours = int(m_ew.group(1))
        minutes = int(m_ew.group(2) or 0)
        direction = m_ew.group(3).upper()
        val = hours + minutes / 60.0
        return val if direction == "E" else -val

    m_signed = _ZONE_SIGNED_RE.match(raw)
    if m_signed:
        sign = 1.0 if m_signed.group(1) == "+" else -1.0
        hours = int(m_signed.group(2))
        minutes = int(m_signed.group(3) or 0)
        return sign * (hours + minutes / 60.0)

    if raw == "0" or raw == "0:00":
        return 0.0

    # Fallback numeric hours (e.g. "3" or "-2" in Astrolog convention? Handle plain float as East+ if positive? Wait: Astrolog plain float has West+, e.g. -3 = 3E).
    # Only plain unsigned numbers like "0" are safe; raise on ambiguous formats.
    try:
        val = float(raw)
        return 0.0 if val == 0 else -val
    except ValueError as exc:
        raise ValueError(f"Geçersiz saat dilimi bölgesi (zone): {token}") from exc


def _parse_coord(token: str, is_longitude: bool) -> float:
    """Parse Astrolog coordinate to standard degrees (East=+, West=-, North=+, South=-)."""
    raw = token.strip()

    for pattern in (_COORD_COLON_RE, _COORD_ASTRO_RE):
        m = pattern.match(raw)
        if m:
            if pattern is _COORD_COLON_RE:
                deg = int(m.group(1))
                minute = int(m.group(2))
                sec = float(m.group(3) or 0.0)
                direction = m.group(4).upper()
            else:
                deg = int(m.group(1))
                direction = m.group(2).upper()
                minute = int(m.group(3))
                sec = float(m.group(4) or 0.0)

            val = deg + minute / 60.0 + sec / 3600.0
            if is_longitude:
                if direction == "E":
                    return val
                if direction == "W":
                    return -val
                raise ValueError(f"Boylam için E veya W bekleniyor: {token}")
            else:
                if direction == "N":
                    return val
                if direction == "S":
                    return -val
                raise ValueError(f"Enlem için N veya S bekleniyor: {token}")

    m_dec = _COORD_DEC_DIR_RE.match(raw)
    if m_dec:
        val = float(m_dec.group(1))
        direction = m_dec.group(2).upper()
        if is_longitude:
            if direction == "E":
                return val
            if direction == "W":
                return -val
        else:
            if direction == "N":
                return val
            if direction == "S":
                return -val

    # Plain decimal fallback (Astrolog convention: West positive, North positive).
    val = float(raw)
    return -val if is_longitude else val


def parse_astrolog_as_content(content: str) -> BirthDataInput:
    """Parse Astrolog `.as` file content (`@AI800`, `@0103`, `/qb`, `/zi`, etc.) into `BirthDataInput`."""
    if not content or not content.strip():
        raise ValueError("Boş .as dosyası içeriği.")

    date_str: Optional[str] = None
    time_str: Optional[str] = None
    std_offset: Optional[float] = None
    dst_offset: Optional[float] = None
    longitude: Optional[float] = None
    latitude: Optional[float] = None
    name: str = "Untitled Chart"
    location_name: str = "Unknown Location"
    house_system: str = "P"
    true_node: bool = False

    tokens: List[str] = []
    for raw_line in content.splitlines():
        stripped = raw_line.strip()
        if not stripped or stripped.startswith((";", "@")):
            continue
        tokens.extend(_strip_comment_and_tokenize(stripped))

    idx = 0
    while idx < len(tokens):
        tok = tokens[idx]
        if not tok.startswith(("/", "-")):
            idx += 1
            continue

        sw = tok[1:]
        sw_lower = sw.lower()

        if sw_lower in ("qb", "qa", "qc") and idx + 8 < len(tokens):
            month = _parse_month(tokens[idx + 1])
            day = int(tokens[idx + 2])
            year = int(tokens[idx + 3])
            date_str = f"{year:04d}-{month:02d}-{day:02d}"
            time_str = _parse_time_24h(tokens[idx + 4])
            dst_offset = _parse_dst(tokens[idx + 5])
            std_offset = _parse_zone_east_pos(tokens[idx + 6])
            longitude = _parse_coord(tokens[idx + 7], is_longitude=True)
            latitude = _parse_coord(tokens[idx + 8], is_longitude=False)
            idx += 9
            continue

        if sw_lower == "q" and idx + 4 < len(tokens):
            month = _parse_month(tokens[idx + 1])
            day = int(tokens[idx + 2])
            year = int(tokens[idx + 3])
            date_str = f"{year:04d}-{month:02d}-{day:02d}"
            time_str = _parse_time_24h(tokens[idx + 4])
            idx += 5
            continue

        if sw_lower == "zi" and idx + 2 < len(tokens):
            name = tokens[idx + 1].strip() or name
            location_name = tokens[idx + 2].strip() or location_name
            idx += 3
            continue

        if sw_lower == "z" and idx + 1 < len(tokens):
            std_offset = _parse_zone_east_pos(tokens[idx + 1])
            idx += 2
            continue

        if sw_lower == "z0" and idx + 1 < len(tokens):
            dst_offset = _parse_dst(tokens[idx + 1])
            idx += 2
            continue

        if sw_lower == "zl" and idx + 2 < len(tokens):
            longitude = _parse_coord(tokens[idx + 1], is_longitude=True)
            latitude = _parse_coord(tokens[idx + 2], is_longitude=False)
            idx += 3
            continue

        if sw_lower == "c" and idx + 1 < len(tokens):
            hs = _HOUSE_SYSTEM_ALIASES.get(tokens[idx + 1].strip().lower())
            if hs:
                house_system = hs
            idx += 2
            continue

        if sw == "Yu":
            true_node = True
            idx += 1
            continue

        if sw == "Yu0":
            true_node = False
            idx += 1
            continue

        idx += 1

    if date_str is None or time_str is None:
        raise ValueError(".as dosyasında geçerli tarih/saat (/qb veya /q) bulunamadı.")
    if latitude is None or longitude is None:
        raise ValueError(".as dosyasında geçerli enlem/boylam bilgisi bulunamadı.")

    manual_std: Optional[float] = None
    manual_dst: Optional[float] = None
    manual_utc: Optional[float] = None
    if std_offset is not None and dst_offset is not None:
        manual_std = round(std_offset, 6)
        manual_dst = round(dst_offset, 6)
        manual_utc = round(std_offset + dst_offset, 6)

    matched_city = find_nearest_city(
        latitude=latitude,
        longitude=longitude,
        location_hint=location_name if location_name != "Unknown Location" else None,
    )

    return BirthDataInput(
        name=name,
        date=date_str,
        time=time_str,
        location_name=location_name,
        latitude=round(latitude, 6),
        longitude=round(longitude, 6),
        timezone=matched_city.timezone if matched_city else None,
        manual_utc_offset_hours=manual_utc,
        manual_std_offset_hours=manual_std,
        manual_dst_hours=manual_dst,
        house_system=house_system,
        true_node=true_node,
        lang="en",
    )


def _format_time_12h(time_str: str) -> str:
    parts = time_str.strip().split(":")
    hour = int(parts[0])
    minute = int(parts[1])
    suffix = "am" if hour < 12 else "pm"
    hour12 = hour % 12
    if hour12 == 0:
        hour12 = 12
    return f"{hour12}:{minute:02d}{suffix}"


def _format_dst_flag(dst_hours: float) -> str:
    if abs(dst_hours - 1.0) < 1e-6:
        return "DT"
    if abs(dst_hours) < 1e-6:
        return "ST"
    if abs(dst_hours - round(dst_hours)) < 1e-6:
        return str(int(round(dst_hours)))
    total_minutes = int(round(dst_hours * 60))
    sign = "-" if total_minutes < 0 else ""
    h, m = divmod(abs(total_minutes), 60)
    return f"{sign}{h}:{m:02d}"


def _format_zone_astrolog(std_offset_east_pos: float) -> str:
    if abs(std_offset_east_pos) < 1e-6:
        return "0W"
    direction = "E" if std_offset_east_pos > 0 else "W"
    total_minutes = int(round(abs(std_offset_east_pos) * 60))
    hours, minutes = divmod(total_minutes, 60)
    return f"{hours}:{minutes:02d}{direction}"


def _format_dms(value: float, pos_dir: str, neg_dir: str) -> str:
    direction = pos_dir if value >= 0 else neg_dir
    total_seconds = int(round(abs(value) * 3600))
    deg, rem = divmod(total_seconds, 3600)
    minute, sec = divmod(rem, 60)
    return f"{deg}:{minute:02d}:{sec:02d}{direction}"


def _sanitize_quoted(text: str) -> str:
    return text.replace('"', "'").replace("\r", " ").replace("\n", " ").strip()


def export_astrolog_as_content(
    birth: BirthDataInput,
    resolved_std_offset: float,
    resolved_dst_offset: float,
) -> str:
    """Export `BirthDataInput` as an Astrolog 8.00 `@AI800` `.as` chart file string."""
    year, month, day = (int(p) for p in birth.date.strip().split("-"))
    mon_en = _MONTH_NAMES_EN[month]
    time_12h = _format_time_12h(birth.time)

    if birth.manual_std_offset_hours is not None and birth.manual_dst_hours is not None:
        std_offset = birth.manual_std_offset_hours
        dst_offset = birth.manual_dst_hours
    elif birth.manual_utc_offset_hours is not None and (
        abs((resolved_std_offset + resolved_dst_offset) - birth.manual_utc_offset_hours) > 1e-6
    ):
        # Preserve explicit total UTC override when std/dst split wasn't provided separately.
        std_offset = birth.manual_utc_offset_hours
        dst_offset = 0.0
    else:
        std_offset = (
            birth.manual_std_offset_hours
            if birth.manual_std_offset_hours is not None
            else resolved_std_offset
        )
        dst_offset = (
            birth.manual_dst_hours
            if birth.manual_dst_hours is not None
            else resolved_dst_offset
        )

    dst_str = _format_dst_flag(dst_offset)
    zone_str = _format_zone_astrolog(std_offset)
    lon_str = _format_dms(birth.longitude, "E", "W")
    lat_str = _format_dms(birth.latitude, "N", "S")

    safe_name = _sanitize_quoted(birth.name or "Untitled Chart")
    safe_loc = _sanitize_quoted(birth.location_name or "Unknown Location")

    lines = [
        "@AI800  ; Astrolog chart info.",
        f"/qb {mon_en} {day} {year} {time_12h} {dst_str} {zone_str}  {lon_str} {lat_str}",
        f'/zi "{safe_name}" "{safe_loc}"',
    ]
    return "\n".join(lines) + "\n"
