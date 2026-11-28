"""Astrological aspect calculations (major & minor aspects, applying/separating detection, TR/EN/FR i18n)."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable, List, Literal, Optional, Sequence, Tuple

from backend.core.constants import format_orb, get_planet_name, normalize_lang
from backend.schemas import AspectItem, LanguageCode, PlanetPosition


@dataclass(frozen=True)
class AspectDefinition:
    aspect_type: str
    aspect_tr: str
    aspect_en: str
    aspect_fr: str
    symbol: str
    exact_angle: float
    nature: Literal["hard", "soft", "neutral"]
    natal_orb: float
    is_major: bool = True


MAJOR_ASPECTS: Tuple[AspectDefinition, ...] = (
    AspectDefinition("Conjunction", "Kavuşum", "Conjunction", "Conjonction", "☌", 0.0, "neutral", 7.0, True),
    AspectDefinition("Opposition", "Karşıt", "Opposition", "Opposition", "☍", 180.0, "hard", 7.0, True),
    AspectDefinition("Square", "Kare", "Square", "Carré", "□", 90.0, "hard", 7.0, True),
    AspectDefinition("Trine", "Üçgen", "Trine", "Trigone", "△", 120.0, "soft", 7.0, True),
    AspectDefinition("Sextile", "Altılık", "Sextile", "Sextile", "✶", 60.0, "soft", 6.0, True),
)

MINOR_ASPECTS: Tuple[AspectDefinition, ...] = (
    AspectDefinition("Quincunx", "İnkunjunkt", "Quincunx", "Quinconce", "⚻", 150.0, "neutral", 2.5, False),
    AspectDefinition("SemiSextile", "Yarı-Altılık", "Semi-Sextile", "Semi-Sextile", "⚺", 30.0, "soft", 2.0, False),
    AspectDefinition("SemiSquare", "Yarı-Kare", "Semi-Square", "Semi-Carré", "∠", 45.0, "hard", 2.0, False),
    AspectDefinition("Sesquiquadrate", "Birbuçuk-Kare", "Sesquiquadrate", "Sesquicarré", "⚼", 135.0, "hard", 2.0, False),
)

ALL_ASPECTS: Tuple[AspectDefinition, ...] = MAJOR_ASPECTS + MINOR_ASPECTS


def get_aspect_name(adef: AspectDefinition, lang: LanguageCode = "tr") -> str:
    """Return localized aspect name for the given language."""
    norm = normalize_lang(lang)
    return getattr(adef, f"aspect_{norm}")


def angular_distance(lon1: float, lon2: float) -> float:
    """Return shortest unsigned angular separation in degrees [0.0, 180.0]."""
    diff = ((lon1 - lon2 + 180.0) % 360.0) - 180.0
    return abs(diff)


def is_aspect_applying(
    lon1: float,
    speed1: float,
    lon2: float,
    speed2: float,
    exact_angle: float,
) -> bool:
    """Return True if the angular orb is decreasing over an infinitesimal forward time step."""
    if speed1 == 0.0 and speed2 == 0.0:
        return False
    dt = 1e-5
    orb_now = abs(angular_distance(lon1, lon2) - exact_angle)
    orb_next = abs(angular_distance(lon1 + speed1 * dt, lon2 + speed2 * dt) - exact_angle)
    return orb_next < orb_now


def _match_aspect(
    p1: PlanetPosition,
    p2: PlanetPosition,
    aspect_defs: Sequence[AspectDefinition],
    orb_override: Optional[float] = None,
    minor_orb_override: Optional[float] = None,
    p2_stationary: bool = False,
    static_comparison: bool = False,
    lang: LanguageCode = "tr",
) -> Optional[AspectItem]:
    norm_lang = normalize_lang(lang)
    dist = angular_distance(p1.longitude, p2.longitude)
    best_def: Optional[AspectDefinition] = None
    best_orb: float = 999.0

    for adef in aspect_defs:
        if adef.is_major:
            max_orb = orb_override if orb_override is not None else adef.natal_orb
        else:
            max_orb = (
                minor_orb_override
                if minor_orb_override is not None
                else (orb_override if orb_override is not None else adef.natal_orb)
            )
        orb = abs(dist - adef.exact_angle)
        if orb <= max_orb and orb < best_orb:
            best_def = adef
            best_orb = orb

    if best_def is None:
        return None

    if static_comparison:
        applying = False
    else:
        speed2 = 0.0 if p2_stationary else p2.speed
        applying = is_aspect_applying(
            p1.longitude,
            p1.speed,
            p2.longitude,
            speed2,
            best_def.exact_angle,
        )

    return AspectItem(
        point1_id=p1.id,
        point1_tr=get_planet_name(p1.id, norm_lang),
        point1_symbol=p1.symbol,
        point2_id=p2.id,
        point2_tr=get_planet_name(p2.id, norm_lang),
        point2_symbol=p2.symbol,
        aspect_type=best_def.aspect_type,
        aspect_tr=get_aspect_name(best_def, norm_lang),
        aspect_symbol=best_def.symbol,
        exact_angle=best_def.exact_angle,
        orb=round(best_orb, 4),
        formatted_orb=format_orb(best_orb),
        is_applying=applying,
        nature=best_def.nature,
    )


def calculate_natal_aspects(
    points: Sequence[PlanetPosition],
    include_minor: bool = True,
    orb_override: Optional[float] = None,
    minor_orb_override: Optional[float] = None,
    excluded_ids: Optional[Iterable[str]] = ("SouthNode",),
    lang: LanguageCode = "tr",
) -> List[AspectItem]:
    """Compute pairwise aspects within a single chart, sorted by ascending orb."""
    norm_lang = normalize_lang(lang)
    excluded = set(excluded_ids or ())
    filtered = [p for p in points if p.id not in excluded]
    aspect_defs = ALL_ASPECTS if include_minor else MAJOR_ASPECTS

    items: List[AspectItem] = []
    n = len(filtered)
    for i in range(n):
        for j in range(i + 1, n):
            match = _match_aspect(
                filtered[i],
                filtered[j],
                aspect_defs,
                orb_override=orb_override,
                minor_orb_override=minor_orb_override,
                p2_stationary=False,
                lang=norm_lang,
            )
            if match is not None:
                items.append(match)

    items.sort(key=lambda a: a.orb)
    return items


def calculate_cross_aspects(
    moving_points: Sequence[PlanetPosition],
    target_points: Sequence[PlanetPosition],
    include_minor: bool = False,
    orb_override: Optional[float] = None,
    minor_orb_override: Optional[float] = None,
    targets_are_stationary: bool = True,
    static_comparison: bool = False,
    excluded_moving_ids: Optional[Iterable[str]] = ("SouthNode",),
    excluded_target_ids: Optional[Iterable[str]] = ("SouthNode",),
    lang: LanguageCode = "tr",
) -> List[AspectItem]:
    """Compute aspects from moving_points to target_points, sorted by ascending orb."""
    norm_lang = normalize_lang(lang)
    ex_moving = set(excluded_moving_ids or ())
    ex_target = set(excluded_target_ids or ())
    aspect_defs = ALL_ASPECTS if include_minor else MAJOR_ASPECTS

    items: List[AspectItem] = []
    for p1 in moving_points:
        if p1.id in ex_moving:
            continue
        for p2 in target_points:
            if p2.id in ex_target:
                continue
            match = _match_aspect(
                p1,
                p2,
                aspect_defs,
                orb_override=orb_override,
                minor_orb_override=minor_orb_override,
                p2_stationary=targets_are_stationary,
                static_comparison=static_comparison,
                lang=norm_lang,
            )
            if match is not None:
                items.append(match)

    items.sort(key=lambda a: a.orb)
    return items
