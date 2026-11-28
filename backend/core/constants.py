"""Swiss Ephemeris configuration, localized zodiac/planet metadata, and shared astrological helpers."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
import os
from pathlib import Path
import threading
from typing import Any, Dict, List, Optional, Sequence, Tuple

import swisseph as swe

from backend.paths import BUNDLE_DIR
from backend.schemas import HouseCusp, LanguageCode, PlanetPosition

EPHEM_DIR: str = str(BUNDLE_DIR / "data" / "ephem")
os.environ["SE_EPHE_PATH"] = EPHEM_DIR
swe.set_ephe_path(EPHEM_DIR)
_SWE_TLS = threading.local()


def ensure_ephe_path() -> None:
    """Ensure thread-local Swiss Ephemeris path is initialized on worker threads."""
    if not getattr(_SWE_TLS, "initialized", False):
        swe.set_ephe_path(EPHEM_DIR)
        _SWE_TLS.initialized = True


TROPICAL_YEAR_DAYS: float = 365.24219893

SUPPORTED_LANGS: Tuple[LanguageCode, ...] = ("tr", "en", "fr")


def normalize_lang(lang: Optional[str]) -> LanguageCode:
    """Return a validated LanguageCode ('tr', 'en', or 'fr'), defaulting to 'tr'."""
    if lang in ("tr", "en", "fr"):
        return lang  # type: ignore[return-value]
    return "tr"


TURKISH_MONTHS: Dict[int, str] = {
    1: "Ocak",
    2: "Şubat",
    3: "Mart",
    4: "Nisan",
    5: "Mayıs",
    6: "Haziran",
    7: "Temmuz",
    8: "Ağustos",
    9: "Eylül",
    10: "Ekim",
    11: "Kasım",
    12: "Aralık",
}

MONTH_NAMES_I18N: Dict[LanguageCode, Dict[int, str]] = {
    "tr": TURKISH_MONTHS,
    "en": {
        1: "January",
        2: "February",
        3: "March",
        4: "April",
        5: "May",
        6: "June",
        7: "July",
        8: "August",
        9: "September",
        10: "October",
        11: "November",
        12: "December",
    },
    "fr": {
        1: "janvier",
        2: "février",
        3: "mars",
        4: "avril",
        5: "mai",
        6: "juin",
        7: "juillet",
        8: "août",
        9: "septembre",
        10: "octobre",
        11: "novembre",
        12: "décembre",
    },
}

HOUSE_SYSTEMS: Dict[str, str] = {
    "P": "Placidus",
    "W": "Tam Burç (Whole Sign)",
    "K": "Koch",
    "E": "Eşit Ev",
    "R": "Regiomontanus",
    "C": "Campanus",
}

HOUSE_SYSTEMS_I18N: Dict[LanguageCode, Dict[str, str]] = {
    "tr": HOUSE_SYSTEMS,
    "en": {
        "P": "Placidus",
        "W": "Whole Sign",
        "K": "Koch",
        "E": "Equal House",
        "R": "Regiomontanus",
        "C": "Campanus",
    },
    "fr": {
        "P": "Placidus",
        "W": "Signes Entiers (Whole Sign)",
        "K": "Koch",
        "E": "Maisons Égales",
        "R": "Regiomontanus",
        "C": "Campanus",
    },
}

ELEMENTS_I18N: Dict[str, Dict[LanguageCode, str]] = {
    "fire": {"tr": "Ateş", "en": "Fire", "fr": "Feu"},
    "earth": {"tr": "Toprak", "en": "Earth", "fr": "Terre"},
    "air": {"tr": "Hava", "en": "Air", "fr": "Air"},
    "water": {"tr": "Su", "en": "Water", "fr": "Eau"},
}

MODALITIES_I18N: Dict[str, Dict[LanguageCode, str]] = {
    "cardinal": {"tr": "Öncü", "en": "Cardinal", "fr": "Cardinal"},
    "fixed": {"tr": "Sabit", "en": "Fixed", "fr": "Fixe"},
    "mutable": {"tr": "Değişken", "en": "Mutable", "fr": "Mutable"},
}

DIGNITIES_I18N: Dict[str, Dict[LanguageCode, str]] = {
    "domicile": {"tr": "Yönetici", "en": "Domicile", "fr": "Domicile"},
    "exaltation": {"tr": "Yücelim", "en": "Exaltation", "fr": "Exaltation"},
    "detriment": {"tr": "Zararda", "en": "Detriment", "fr": "Exil"},
    "fall": {"tr": "Düşüşte", "en": "Fall", "fr": "Chute"},
    "domicile_exaltation": {
        "tr": "Yönetici / Yücelim",
        "en": "Domicile / Exaltation",
        "fr": "Domicile / Exaltation",
    },
    "detriment_fall": {
        "tr": "Zararda / Düşüşte",
        "en": "Detriment / Fall",
        "fr": "Exil / Chute",
    },
}

SECT_I18N: Dict[bool, Dict[LanguageCode, str]] = {
    True: {
        "tr": "Gündüz Haritası (Diurnal)",
        "en": "Day Chart (Diurnal)",
        "fr": "Thème Diurne",
    },
    False: {
        "tr": "Gece Haritası (Nocturnal)",
        "en": "Night Chart (Nocturnal)",
        "fr": "Thème Nocturne",
    },
}

ZODIAC_SIGNS: Tuple[Dict[str, Any], ...] = (
    {
        "sign_index": 0,
        "sign_id": "Ari",
        "sign_tr": "Koç",
        "sign_en": "Aries",
        "sign_fr": "Bélier",
        "sign_symbol": "♈",
        "element_key": "fire",
        "element": "Ateş",
        "modality_key": "cardinal",
        "modality": "Öncü",
        "ruler_id": "Mars",
        "ruler_tr": "Mars",
        "traditional_ruler_id": "Mars",
        "traditional_ruler_tr": "Mars",
    },
    {
        "sign_index": 1,
        "sign_id": "Tau",
        "sign_tr": "Boğa",
        "sign_en": "Taurus",
        "sign_fr": "Taureau",
        "sign_symbol": "♉",
        "element_key": "earth",
        "element": "Toprak",
        "modality_key": "fixed",
        "modality": "Sabit",
        "ruler_id": "Venus",
        "ruler_tr": "Venüs",
        "traditional_ruler_id": "Venus",
        "traditional_ruler_tr": "Venüs",
    },
    {
        "sign_index": 2,
        "sign_id": "Gem",
        "sign_tr": "İkizler",
        "sign_en": "Gemini",
        "sign_fr": "Gémeaux",
        "sign_symbol": "♊",
        "element_key": "air",
        "element": "Hava",
        "modality_key": "mutable",
        "modality": "Değişken",
        "ruler_id": "Mercury",
        "ruler_tr": "Merkür",
        "traditional_ruler_id": "Mercury",
        "traditional_ruler_tr": "Merkür",
    },
    {
        "sign_index": 3,
        "sign_id": "Can",
        "sign_tr": "Yengeç",
        "sign_en": "Cancer",
        "sign_fr": "Cancer",
        "sign_symbol": "♋",
        "element_key": "water",
        "element": "Su",
        "modality_key": "cardinal",
        "modality": "Öncü",
        "ruler_id": "Moon",
        "ruler_tr": "Ay",
        "traditional_ruler_id": "Moon",
        "traditional_ruler_tr": "Ay",
    },
    {
        "sign_index": 4,
        "sign_id": "Leo",
        "sign_tr": "Aslan",
        "sign_en": "Leo",
        "sign_fr": "Lion",
        "sign_symbol": "♌",
        "element_key": "fire",
        "element": "Ateş",
        "modality_key": "fixed",
        "modality": "Sabit",
        "ruler_id": "Sun",
        "ruler_tr": "Güneş",
        "traditional_ruler_id": "Sun",
        "traditional_ruler_tr": "Güneş",
    },
    {
        "sign_index": 5,
        "sign_id": "Vir",
        "sign_tr": "Başak",
        "sign_en": "Virgo",
        "sign_fr": "Vierge",
        "sign_symbol": "♍",
        "element_key": "earth",
        "element": "Toprak",
        "modality_key": "mutable",
        "modality": "Değişken",
        "ruler_id": "Mercury",
        "ruler_tr": "Merkür",
        "traditional_ruler_id": "Mercury",
        "traditional_ruler_tr": "Merkür",
    },
    {
        "sign_index": 6,
        "sign_id": "Lib",
        "sign_tr": "Terazi",
        "sign_en": "Libra",
        "sign_fr": "Balance",
        "sign_symbol": "♎",
        "element_key": "air",
        "element": "Hava",
        "modality_key": "cardinal",
        "modality": "Öncü",
        "ruler_id": "Venus",
        "ruler_tr": "Venüs",
        "traditional_ruler_id": "Venus",
        "traditional_ruler_tr": "Venüs",
    },
    {
        "sign_index": 7,
        "sign_id": "Sco",
        "sign_tr": "Akrep",
        "sign_en": "Scorpio",
        "sign_fr": "Scorpion",
        "sign_symbol": "♏",
        "element_key": "water",
        "element": "Su",
        "modality_key": "fixed",
        "modality": "Sabit",
        "ruler_id": "Pluto",
        "ruler_tr": "Plüton",
        "traditional_ruler_id": "Mars",
        "traditional_ruler_tr": "Mars",
    },
    {
        "sign_index": 8,
        "sign_id": "Sag",
        "sign_tr": "Yay",
        "sign_en": "Sagittarius",
        "sign_fr": "Sagittaire",
        "sign_symbol": "♐",
        "element_key": "fire",
        "element": "Ateş",
        "modality_key": "mutable",
        "modality": "Değişken",
        "ruler_id": "Jupiter",
        "ruler_tr": "Jüpiter",
        "traditional_ruler_id": "Jupiter",
        "traditional_ruler_tr": "Jüpiter",
    },
    {
        "sign_index": 9,
        "sign_id": "Cap",
        "sign_tr": "Oğlak",
        "sign_en": "Capricorn",
        "sign_fr": "Capricorne",
        "sign_symbol": "♑",
        "element_key": "earth",
        "element": "Toprak",
        "modality_key": "cardinal",
        "modality": "Öncü",
        "ruler_id": "Saturn",
        "ruler_tr": "Satürn",
        "traditional_ruler_id": "Saturn",
        "traditional_ruler_tr": "Satürn",
    },
    {
        "sign_index": 10,
        "sign_id": "Aqu",
        "sign_tr": "Kova",
        "sign_en": "Aquarius",
        "sign_fr": "Verseau",
        "sign_symbol": "♒",
        "element_key": "air",
        "element": "Hava",
        "modality_key": "fixed",
        "modality": "Sabit",
        "ruler_id": "Uranus",
        "ruler_tr": "Uranüs",
        "traditional_ruler_id": "Saturn",
        "traditional_ruler_tr": "Satürn",
    },
    {
        "sign_index": 11,
        "sign_id": "Pis",
        "sign_tr": "Balık",
        "sign_en": "Pisces",
        "sign_fr": "Poissons",
        "sign_symbol": "♓",
        "element_key": "water",
        "element": "Su",
        "modality_key": "mutable",
        "modality": "Değişken",
        "ruler_id": "Neptune",
        "ruler_tr": "Neptün",
        "traditional_ruler_id": "Jupiter",
        "traditional_ruler_tr": "Jüpiter",
    },
)

ESSENTIAL_DIGNITY_KEYS: Dict[str, Dict[int, str]] = {
    "Sun": {4: "domicile", 0: "exaltation", 10: "detriment", 6: "fall"},
    "Moon": {3: "domicile", 1: "exaltation", 9: "detriment", 7: "fall"},
    "Mercury": {2: "domicile", 5: "domicile_exaltation", 8: "detriment", 11: "detriment_fall"},
    "Venus": {1: "domicile", 6: "domicile", 11: "exaltation", 0: "detriment", 7: "detriment", 5: "fall"},
    "Mars": {0: "domicile", 7: "domicile", 9: "exaltation", 1: "detriment", 6: "detriment", 3: "fall"},
    "Jupiter": {8: "domicile", 11: "domicile", 3: "exaltation", 2: "detriment", 5: "detriment", 9: "fall"},
    "Saturn": {9: "domicile", 10: "domicile", 6: "exaltation", 3: "detriment", 4: "detriment", 0: "fall"},
    "Uranus": {10: "domicile", 7: "exaltation", 4: "detriment", 1: "fall"},
    "Neptune": {11: "domicile", 3: "exaltation", 5: "detriment", 9: "fall"},
    "Pluto": {7: "domicile", 4: "exaltation", 1: "detriment", 10: "fall"},
}

ESSENTIAL_DIGNITIES: Dict[str, Dict[int, str]] = {
    pid: {idx: DIGNITIES_I18N[key]["tr"] for idx, key in sign_map.items()}
    for pid, sign_map in ESSENTIAL_DIGNITY_KEYS.items()
}

PLANET_META: Dict[str, Dict[str, Any]] = {
    "Sun": {"name_tr": "Güneş", "name_en": "Sun", "name_fr": "Soleil", "symbol": "☉", "swe_id": swe.SUN},
    "Moon": {"name_tr": "Ay", "name_en": "Moon", "name_fr": "Lune", "symbol": "☽", "swe_id": swe.MOON},
    "Mercury": {"name_tr": "Merkür", "name_en": "Mercury", "name_fr": "Mercure", "symbol": "☿", "swe_id": swe.MERCURY},
    "Venus": {"name_tr": "Venüs", "name_en": "Venus", "name_fr": "Vénus", "symbol": "♀", "swe_id": swe.VENUS},
    "Mars": {"name_tr": "Mars", "name_en": "Mars", "name_fr": "Mars", "symbol": "♂", "swe_id": swe.MARS},
    "Jupiter": {"name_tr": "Jüpiter", "name_en": "Jupiter", "name_fr": "Jupiter", "symbol": "♃", "swe_id": swe.JUPITER},
    "Saturn": {"name_tr": "Satürn", "name_en": "Saturn", "name_fr": "Saturne", "symbol": "♄", "swe_id": swe.SATURN},
    "Uranus": {"name_tr": "Uranüs", "name_en": "Uranus", "name_fr": "Uranus", "symbol": "♅", "swe_id": swe.URANUS},
    "Neptune": {"name_tr": "Neptün", "name_en": "Neptune", "name_fr": "Neptune", "symbol": "♆", "swe_id": swe.NEPTUNE},
    "Pluto": {"name_tr": "Plüton", "name_en": "Pluto", "name_fr": "Pluton", "symbol": "♇", "swe_id": swe.PLUTO},
    "Chiron": {"name_tr": "Kiron", "name_en": "Chiron", "name_fr": "Chiron", "symbol": "⚷", "swe_id": swe.CHIRON},
    "NorthNode": {"name_tr": "Kuzey Ay Düğümü", "name_en": "North Node", "name_fr": "Nœud Nord", "symbol": "☊", "swe_id": swe.MEAN_NODE},
    "SouthNode": {"name_tr": "Güney Ay Düğümü", "name_en": "South Node", "name_fr": "Nœud Sud", "symbol": "☋", "swe_id": None},
    "Lilith": {"name_tr": "Kara Ay Lilith", "name_en": "Black Moon Lilith", "name_fr": "Lilith", "symbol": "⚸", "swe_id": swe.MEAN_APOG},
    "PartOfFortune": {"name_tr": "Şans Noktası", "name_en": "Part of Fortune", "name_fr": "Part de Fortune", "symbol": "⊗", "swe_id": None},
    "Vertex": {"name_tr": "Vertex", "name_en": "Vertex", "name_fr": "Vertex", "symbol": "Vx", "swe_id": None},
    "ASC": {"name_tr": "Yükselen", "name_en": "Ascendant", "name_fr": "Ascendant", "symbol": "ASC", "swe_id": None},
    "MC": {"name_tr": "Tepe Noktası", "name_en": "Midheaven", "name_fr": "Milieu du Ciel", "symbol": "MC", "swe_id": None},
}

CLASSICAL_MODERN_PLANET_IDS: Tuple[str, ...] = (
    "Sun",
    "Moon",
    "Mercury",
    "Venus",
    "Mars",
    "Jupiter",
    "Saturn",
    "Uranus",
    "Neptune",
    "Pluto",
)

SWE_PLANET_ORDER: Tuple[str, ...] = (
    "Sun",
    "Moon",
    "Mercury",
    "Venus",
    "Mars",
    "Jupiter",
    "Saturn",
    "Uranus",
    "Neptune",
    "Pluto",
    "Chiron",
    "NorthNode",
    "Lilith",
)

SLOW_PLANET_IDS: Tuple[str, ...] = (
    "Jupiter",
    "Saturn",
    "Uranus",
    "Neptune",
    "Pluto",
    "Chiron",
    "NorthNode",
)


def normalize_lon(lon: float) -> float:
    """Wrap an ecliptic longitude cleanly into [0.0, 360.0)."""
    return lon % 360.0


def format_deg(deg_in_sign: float) -> str:
    """Format a degree within a sign (0..30) as D°MM' without overflowing to 30°."""
    clamped = max(0.0, min(deg_in_sign, 29.999999))
    d = int(clamped)
    m = int((clamped - d) * 60.0)
    if m >= 60:
        m = 59
    return f"{d}°{m:02d}'"


def format_orb(orb: float) -> str:
    """Format an orb value in degrees as D°MM' rounded to the nearest arcminute."""
    total_minutes = int(round(abs(orb) * 60.0))
    d, m = divmod(total_minutes, 60)
    return f"{d}°{m:02d}'"


def get_planet_name(planet_id: str, lang: LanguageCode = "tr") -> str:
    """Return the localized planet/point name for the given language."""
    norm = normalize_lang(lang)
    meta = PLANET_META[planet_id]
    return str(meta[f"name_{norm}"])


def get_house_system_name(hsys_code: str, lang: LanguageCode = "tr") -> str:
    """Return the localized house system name."""
    norm = normalize_lang(lang)
    table = HOUSE_SYSTEMS_I18N[norm]
    return table.get(hsys_code, table["P"])


def get_sect_label(is_day_chart: bool, lang: LanguageCode = "tr") -> str:
    """Return the localized Day/Night sect label."""
    norm = normalize_lang(lang)
    return SECT_I18N[is_day_chart][norm]


def get_element_keys(lang: LanguageCode = "tr") -> Tuple[str, ...]:
    """Return the 4 localized element names in canonical order."""
    norm = normalize_lang(lang)
    return tuple(ELEMENTS_I18N[k][norm] for k in ("fire", "earth", "air", "water"))


def get_modality_keys(lang: LanguageCode = "tr") -> Tuple[str, ...]:
    """Return the 3 localized modality names in canonical order."""
    norm = normalize_lang(lang)
    return tuple(MODALITIES_I18N[k][norm] for k in ("cardinal", "fixed", "mutable"))


def sign_info_from_lon(lon: float, lang: LanguageCode = "tr") -> Tuple[Dict[str, Any], float, str]:
    """Return (localized sign_dict, degree_in_sign, formatted_deg) for a 0..360 longitude."""
    norm_lang = normalize_lang(lang)
    norm = normalize_lon(lon)
    sign_index = int(norm // 30.0) % 12
    deg_in_sign = norm - (sign_index * 30.0)
    base = ZODIAC_SIGNS[sign_index]
    localized = {
        **base,
        "sign_tr": base[f"sign_{norm_lang}"],
        "element": ELEMENTS_I18N[base["element_key"]][norm_lang],
        "modality": MODALITIES_I18N[base["modality_key"]][norm_lang],
        "ruler_tr": get_planet_name(base["ruler_id"], norm_lang),
        "traditional_ruler_tr": get_planet_name(base["traditional_ruler_id"], norm_lang),
    }
    return localized, deg_in_sign, format_deg(deg_in_sign)


def get_dignity_tr(planet_id: str, sign_index: int, lang: LanguageCode = "tr") -> Optional[str]:
    """Return localized essential dignity string if applicable."""
    norm_lang = normalize_lang(lang)
    table = ESSENTIAL_DIGNITY_KEYS.get(planet_id)
    if not table:
        return None
    key = table.get(sign_index)
    if not key:
        return None
    return DIGNITIES_I18N[key][norm_lang]


def find_house_for_longitude(lon: float, cusps: Sequence[float]) -> int:
    """Determine 1..12 house placement for an ecliptic longitude given 12 cusps."""
    norm_lon = normalize_lon(lon)
    for idx in range(12):
        start = normalize_lon(cusps[idx])
        end = normalize_lon(cusps[(idx + 1) % 12])
        span = (end - start) % 360.0
        offset = (norm_lon - start) % 360.0
        if span > 0.0 and offset < span:
            return idx + 1
    return 1


def is_day_chart_from_longitudes(sun_lon: float, asc_lon: float) -> bool:
    """Return True when the Sun is above the Ascendant-Descendant horizon (Houses 7..12)."""
    rel = (normalize_lon(sun_lon) - normalize_lon(asc_lon)) % 360.0
    return 180.0 <= rel < 360.0


def datetime_to_jd_ut(date_str: str, time_str: str, utc_offset_hours: float) -> Tuple[float, datetime]:
    """Convert local YYYY-MM-DD and HH:MM with UTC offset (East+) into Julian Day UT and UTC datetime."""
    parts_d = date_str.strip().split("-")
    parts_t = time_str.strip().split(":")
    year, month, day = int(parts_d[0]), int(parts_d[1]), int(parts_d[2])
    hour = int(parts_t[0])
    minute = int(parts_t[1]) if len(parts_t) > 1 else 0
    second = int(parts_t[2]) if len(parts_t) > 2 else 0

    local_dt = datetime(year, month, day, hour, minute, second)
    utc_dt = (local_dt - timedelta(hours=utc_offset_hours)).replace(tzinfo=timezone.utc)
    ut_hour = utc_dt.hour + utc_dt.minute / 60.0 + utc_dt.second / 3600.0
    jd_ut = swe.julday(utc_dt.year, utc_dt.month, utc_dt.day, ut_hour)
    return jd_ut, utc_dt


def jd_ut_to_datetime(jd_ut: float) -> datetime:
    """Convert Julian Day UT into a timezone-aware UTC datetime rounded to the nearest second."""
    year, month, day, ut_hours = swe.revjul(jd_ut)
    total_seconds = int(round(ut_hours * 3600.0))
    base = datetime(year, month, day, tzinfo=timezone.utc)
    return base + timedelta(seconds=total_seconds)


def format_localized_datetime(dt: datetime, lang: LanguageCode = "tr") -> str:
    """Format a datetime as e.g. '14 Mart 2027 18:42' | '14 March 2027 18:42' | '14 mars 2027 18:42'."""
    norm = normalize_lang(lang)
    month_name = MONTH_NAMES_I18N[norm][dt.month]
    return f"{dt.day} {month_name} {dt.year} {dt.hour:02d}:{dt.minute:02d}"


def format_turkish_datetime(dt: datetime) -> str:
    """Backward-compatible Turkish datetime formatter."""
    return format_localized_datetime(dt, "tr")


def get_swe_body_id(planet_id: str, true_node: bool = False) -> int:
    """Return the Swiss Ephemeris body ID for a planet, honoring true_node for NorthNode."""
    if planet_id == "NorthNode":
        return swe.TRUE_NODE if true_node else swe.MEAN_NODE
    swe_id = PLANET_META[planet_id]["swe_id"]
    if swe_id is None:
        raise ValueError(f"Body '{planet_id}' does not map directly to a Swiss Ephemeris planet ID.")
    return int(swe_id)


def calc_swe_body(jd_ut: float, swe_body: int) -> Tuple[float, float, float]:
    """Calculate (longitude, latitude, speed_lon) via Swiss Ephemeris with Moshier fallback."""
    ensure_ephe_path()
    flags = swe.FLG_SWIEPH | swe.FLG_SPEED
    try:
        xx, _ = swe.calc_ut(jd_ut, swe_body, flags)
    except swe.Error:
        xx, _ = swe.calc_ut(jd_ut, swe_body, swe.FLG_MOSEPH | swe.FLG_SPEED)
    return normalize_lon(float(xx[0])), float(xx[1]), float(xx[3])


def calc_houses(jd_ut: float, latitude: float, longitude: float, house_system: str) -> Tuple[List[float], List[float], str]:
    """Compute 12 house cusps and ascmc array via Swiss Ephemeris."""
    ensure_ephe_path()
    hsys_code = (house_system or "P").upper()
    if hsys_code not in HOUSE_SYSTEMS:
        hsys_code = "P"
    cusps, ascmc = swe.houses_ex(jd_ut, latitude, longitude, hsys_code.encode("ascii"))
    return [normalize_lon(float(c)) for c in cusps[:12]], [normalize_lon(float(a)) for a in ascmc], hsys_code


def build_planet_position(
    planet_id: str,
    longitude: float,
    house: int,
    latitude: float = 0.0,
    speed: float = 0.0,
    secondary_house: Optional[int] = None,
    lang: LanguageCode = "tr",
) -> PlanetPosition:
    """Construct a validated, localized PlanetPosition instance from raw coordinates."""
    norm_lang = normalize_lang(lang)
    meta = PLANET_META[planet_id]
    norm_lon = normalize_lon(longitude)
    sign_info, deg_in_sign, formatted_deg = sign_info_from_lon(norm_lon, lang=norm_lang)
    return PlanetPosition(
        id=planet_id,
        name_tr=get_planet_name(planet_id, norm_lang),
        symbol=meta["symbol"],
        longitude=round(norm_lon, 6),
        latitude=round(latitude, 6),
        speed=round(speed, 6),
        is_retrograde=speed < 0.0,
        sign_index=sign_info["sign_index"],
        sign_id=sign_info["sign_id"],
        sign_tr=sign_info["sign_tr"],
        sign_symbol=sign_info["sign_symbol"],
        element=sign_info["element"],
        modality=sign_info["modality"],
        degree_in_sign=round(deg_in_sign, 6),
        formatted_deg=formatted_deg,
        house=house,
        secondary_house=secondary_house,
        dignity_tr=get_dignity_tr(planet_id, sign_info["sign_index"], lang=norm_lang),
    )


def build_house_cusps(cusps: Sequence[float], lang: LanguageCode = "tr") -> List[HouseCusp]:
    """Convert 12 raw cusp longitudes into validated, localized HouseCusp models."""
    norm_lang = normalize_lang(lang)
    items: List[HouseCusp] = []
    for idx in range(12):
        lon = normalize_lon(cusps[idx])
        sign_info, deg_in_sign, formatted_deg = sign_info_from_lon(lon, lang=norm_lang)
        items.append(
            HouseCusp(
                house=idx + 1,
                longitude=round(lon, 6),
                sign_index=sign_info["sign_index"],
                sign_id=sign_info["sign_id"],
                sign_tr=sign_info["sign_tr"],
                sign_symbol=sign_info["sign_symbol"],
                degree_in_sign=round(deg_in_sign, 6),
                formatted_deg=formatted_deg,
                ruler_id=sign_info["ruler_id"],
                ruler_tr=sign_info["ruler_tr"],
            )
        )
    return items


def compute_swe_planets(
    jd_ut: float,
    true_node: bool,
    primary_cusps: Sequence[float],
    secondary_cusps: Optional[Sequence[float]] = None,
    planet_ids: Sequence[str] = SWE_PLANET_ORDER,
    include_south_node: bool = True,
    lang: LanguageCode = "tr",
) -> List[PlanetPosition]:
    """Calculate localized positions for Swiss Ephemeris bodies (plus optional SouthNode) at jd_ut."""
    norm_lang = normalize_lang(lang)
    positions: List[PlanetPosition] = []
    north_node_pos: Optional[Tuple[float, float, float]] = None

    for pid in planet_ids:
        swe_id = get_swe_body_id(pid, true_node=true_node)
        lon, lat, speed = calc_swe_body(jd_ut, swe_id)
        if pid == "NorthNode":
            north_node_pos = (lon, lat, speed)
        house = find_house_for_longitude(lon, primary_cusps)
        sec_house = (
            find_house_for_longitude(lon, secondary_cusps)
            if secondary_cusps is not None
            else None
        )
        positions.append(
            build_planet_position(
                planet_id=pid,
                longitude=lon,
                house=house,
                latitude=lat,
                speed=speed,
                secondary_house=sec_house,
                lang=norm_lang,
            )
        )
        if pid == "NorthNode" and include_south_node and north_node_pos is not None:
            sn_lon = normalize_lon(north_node_pos[0] + 180.0)
            sn_house = find_house_for_longitude(sn_lon, primary_cusps)
            sn_sec_house = (
                find_house_for_longitude(sn_lon, secondary_cusps)
                if secondary_cusps is not None
                else None
            )
            positions.append(
                build_planet_position(
                    planet_id="SouthNode",
                    longitude=sn_lon,
                    house=sn_house,
                    latitude=-north_node_pos[1],
                    speed=north_node_pos[2],
                    secondary_house=sn_sec_house,
                    lang=norm_lang,
                )
            )

    return positions
