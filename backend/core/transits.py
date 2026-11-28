"""Snapshot transit analysis and chronological date-range exact transit scanner (TR/EN/FR i18n)."""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Dict, List, Sequence, Tuple

from backend.core.aspects import (
    ALL_ASPECTS,
    MAJOR_ASPECTS,
    AspectDefinition,
    calculate_cross_aspects,
    get_aspect_name,
)
from backend.core.constants import (
    PLANET_META,
    SLOW_PLANET_IDS,
    SWE_PLANET_ORDER,
    calc_swe_body,
    compute_swe_planets,
    datetime_to_jd_ut,
    format_localized_datetime,
    get_planet_name,
    get_swe_body_id,
    jd_ut_to_datetime,
    normalize_lang,
    sign_info_from_lon,
)
from backend.schemas import (
    LanguageCode,
    NatalChartResponse,
    PlanetPosition,
    TransitScanHit,
    TransitScanRequest,
    TransitScanResponse,
    TransitSnapshotRequest,
    TransitSnapshotResponse,
)

MAX_SCAN_DAYS: int = 1827  # ~5 years

SCAN_NATAL_TARGET_IDS = {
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
    "PartOfFortune",
    "ASC",
    "MC",
}

_TRANSIT_ORB_LABELS: Dict[LanguageCode, Dict[str, str]] = {
    "tr": {
        "tight_1deg": "Hassas 1° Orb (Ana Açılar)",
        "standard": "Standart 3° Orb (Ana Açılar)",
        "custom": "Özel {orb}° Orb (Ana Açılar)",
    },
    "en": {
        "tight_1deg": "Tight 1° Orb (Major Aspects)",
        "standard": "Standard 3° Orb (Major Aspects)",
        "custom": "Custom {orb}° Orb (Major Aspects)",
    },
    "fr": {
        "tight_1deg": "Orbe Serré 1° (Aspects Majeurs)",
        "standard": "Orbe Standard 3° (Aspects Majeurs)",
        "custom": "Orbe Personnalisé {orb}° (Aspects Majeurs)",
    },
}


def _natal_target_points(natal_chart: NatalChartResponse) -> List[PlanetPosition]:
    points = [p for p in natal_chart.planets if p.id in SCAN_NATAL_TARGET_IDS]
    points.extend([natal_chart.ascendant, natal_chart.midheaven])
    return points


def calculate_transit_snapshot(
    req: TransitSnapshotRequest,
    natal_chart: NatalChartResponse,
) -> TransitSnapshotResponse:
    """Calculate a localized snapshot of transiting planets and their aspects to natal positions."""
    lang = normalize_lang(req.lang)
    jd_transit_ut, utc_dt = datetime_to_jd_ut(
        req.transit_date,
        req.transit_time,
        req.transit_utc_offset_hours,
    )

    labels = _TRANSIT_ORB_LABELS[lang]
    if req.orb_mode == "tight_1deg":
        orb_used = 1.0
        orb_label_tr = labels["tight_1deg"]
    elif req.orb_mode == "standard":
        orb_used = 3.0
        orb_label_tr = labels["standard"]
    else:
        orb_used = max(0.1, float(req.custom_orb if req.custom_orb is not None else 1.0))
        orb_label_tr = labels["custom"].format(orb=f"{orb_used:g}")

    natal_cusps = [h.longitude for h in natal_chart.houses]
    planet_ids = SLOW_PLANET_IDS if req.slow_planets_only else SWE_PLANET_ORDER

    transit_planets = compute_swe_planets(
        jd_ut=jd_transit_ut,
        true_node=natal_chart.input.true_node,
        primary_cusps=natal_cusps,
        planet_ids=planet_ids,
        include_south_node=not req.slow_planets_only,
        lang=lang,
    )

    natal_targets = [
        p for p in natal_chart.planets if p.id not in ("SouthNode", "Vertex")
    ] + [natal_chart.ascendant, natal_chart.midheaven]

    aspects_to_natal = calculate_cross_aspects(
        moving_points=transit_planets,
        target_points=natal_targets,
        include_minor=False,
        orb_override=orb_used,
        targets_are_stationary=True,
        lang=lang,
    )

    return TransitSnapshotResponse(
        transit_date=req.transit_date,
        transit_time=req.transit_time,
        transit_utc_iso=utc_dt.strftime("%Y-%m-%dT%H:%M:%SZ"),
        orb_used=orb_used,
        orb_label_tr=orb_label_tr,
        transit_planets=transit_planets,
        aspects_to_natal=aspects_to_natal,
    )


def _signed_angle_diff(lon_tr: float, target_lon: float) -> float:
    """Return signed difference (lon_tr - target_lon) wrapped into [-180.0, 180.0)."""
    return ((lon_tr - target_lon + 180.0) % 360.0) - 180.0


def _aspect_signed_offsets(exact_angle: float) -> Tuple[float, ...]:
    """Return signed offsets representing both waxing and waning exact aspect angles."""
    if exact_angle == 0.0 or exact_angle == 180.0:
        return (exact_angle,)
    return (exact_angle, -exact_angle)


def _refine_exact_crossing(
    swe_id: int,
    target_lon: float,
    a: float,
    b: float,
    da: float,
    iterations: int = 22,
) -> float:
    """Refine a zero-crossing of _signed_angle_diff(lon_tr(jd), target_lon) via bisection."""
    for _ in range(iterations):
        mid = 0.5 * (a + b)
        lon_mid, _, _ = calc_swe_body(mid, swe_id)
        dm = _signed_angle_diff(lon_mid, target_lon)
        if dm == 0.0:
            return mid
        if (da < 0.0 and dm < 0.0) or (da > 0.0 and dm > 0.0):
            a = mid
            da = dm
        else:
            b = mid
    return 0.5 * (a + b)


def scan_transits(
    req: TransitScanRequest,
    natal_chart: NatalChartResponse,
) -> TransitScanResponse:
    """Scan [start_date, end_date] for exact transits to natal points using bisection refinement."""
    lang = normalize_lang(req.lang)
    start_dt = datetime.strptime(req.start_date.strip(), "%Y-%m-%d")
    end_dt = datetime.strptime(req.end_date.strip(), "%Y-%m-%d")

    if end_dt < start_dt:
        return TransitScanResponse(
            start_date=req.start_date,
            end_date=req.end_date,
            total_hits=0,
            hits=[],
        )

    if (end_dt - start_dt).days > MAX_SCAN_DAYS:
        end_dt = start_dt + timedelta(days=MAX_SCAN_DAYS)

    clamped_end_str = end_dt.strftime("%Y-%m-%d")
    jd_start, _ = datetime_to_jd_ut(req.start_date, "00:00", req.display_utc_offset_hours)
    num_days = (end_dt - start_dt).days + 1
    jd_end = jd_start + float(num_days)

    step_days = 1.0 if req.slow_planets_only else 0.5
    num_steps = int(round(num_days / step_days))
    jd_grid = [jd_start + i * step_days for i in range(num_steps + 1)]

    planet_ids = SLOW_PLANET_IDS if req.slow_planets_only else SWE_PLANET_ORDER
    aspect_defs: Sequence[AspectDefinition] = MAJOR_ASPECTS if req.major_aspects_only else ALL_ASPECTS
    natal_targets = _natal_target_points(natal_chart)

    raw_hits: List[Tuple[float, TransitScanHit]] = []

    for pid in planet_ids:
        swe_id = get_swe_body_id(pid, true_node=natal_chart.input.true_node)
        pmeta = PLANET_META[pid]
        p_label = get_planet_name(pid, lang)
        lons = [calc_swe_body(jd, swe_id)[0] for jd in jd_grid]

        for nat in natal_targets:
            nat_label = get_planet_name(nat.id, lang)
            for adef in aspect_defs:
                aspect_label = get_aspect_name(adef, lang)
                for offset in _aspect_signed_offsets(adef.exact_angle):
                    target_lon = (nat.longitude + offset) % 360.0
                    diffs = [_signed_angle_diff(lon, target_lon) for lon in lons]

                    exact_jds: List[float] = []
                    if abs(diffs[0]) < 1e-6:
                        exact_jds.append(jd_grid[0])

                    for idx in range(len(jd_grid) - 1):
                        d0 = diffs[idx]
                        d1 = diffs[idx + 1]
                        if abs(d1 - d0) >= 90.0:
                            continue
                        if (d0 < 0.0 <= d1) or (d0 > 0.0 >= d1):
                            jd_exact = _refine_exact_crossing(
                                swe_id,
                                target_lon,
                                jd_grid[idx],
                                jd_grid[idx + 1],
                                d0,
                            )
                            if jd_start <= jd_exact <= jd_end:
                                exact_jds.append(jd_exact)

                    for jd_exact in exact_jds:
                        exact_lon, _, exact_speed = calc_swe_body(jd_exact, swe_id)
                        if abs(_signed_angle_diff(exact_lon, target_lon)) > 0.05:
                            continue

                        utc_dt = jd_ut_to_datetime(jd_exact)
                        local_dt = utc_dt + timedelta(hours=req.display_utc_offset_hours)
                        sign_info, _, formatted_deg = sign_info_from_lon(exact_lon, lang=lang)

                        hit = TransitScanHit(
                            exact_datetime_local=local_dt.strftime("%Y-%m-%dT%H:%M:%S"),
                            exact_datetime_utc=utc_dt.strftime("%Y-%m-%dT%H:%M:%SZ"),
                            exact_date_display=format_localized_datetime(local_dt, lang=lang),
                            transiting_id=pid,
                            transiting_tr=p_label,
                            transiting_symbol=pmeta["symbol"],
                            aspect_type=adef.aspect_type,
                            aspect_tr=aspect_label,
                            aspect_symbol=adef.symbol,
                            nature=adef.nature,
                            natal_id=nat.id,
                            natal_tr=nat_label,
                            natal_symbol=nat.symbol,
                            exact_longitude=round(exact_lon, 6),
                            sign_tr=sign_info["sign_tr"],
                            sign_symbol=sign_info["sign_symbol"],
                            formatted_deg=formatted_deg,
                            is_retrograde=exact_speed < 0.0,
                        )
                        raw_hits.append((jd_exact, hit))

    raw_hits.sort(key=lambda item: item[0])
    hits = [item[1] for item in raw_hits]

    return TransitScanResponse(
        start_date=req.start_date,
        end_date=clamped_end_str,
        total_hits=len(hits),
        hits=hits,
    )
