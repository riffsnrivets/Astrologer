"""Public calculation facade for Natal Charts, Transits, Secondary Progressions, and Synastry."""

from __future__ import annotations

from typing import Dict

from backend.core.arabic_parts import (
    calculate_arabic_parts,
    calculate_part_of_fortune_longitude,
)
from backend.core.aspects import calculate_natal_aspects
from backend.core.constants import (
    CLASSICAL_MODERN_PLANET_IDS,
    build_house_cusps,
    build_planet_position,
    calc_houses,
    compute_swe_planets,
    datetime_to_jd_ut,
    find_house_for_longitude,
    get_element_keys,
    get_house_system_name,
    get_modality_keys,
    get_sect_label,
    is_day_chart_from_longitudes,
    normalize_lang,
    normalize_lon,
)
from backend.core.fixed_stars import calculate_fixed_star_conjunctions
from backend.core.progressions import calculate_progressions
from backend.core.synastry import calculate_synastry
from backend.core.transits import calculate_transit_snapshot, scan_transits
from backend.schemas import (
    BirthDataInput,
    ElementModalitySummary,
    LanguageCode,
    NatalChartResponse,
    PlanetPosition,
    QuickPreviewResponse,
)

__all__ = [
    "calculate_natal_chart",
    "calculate_quick_preview",
    "calculate_transit_snapshot",
    "scan_transits",
    "calculate_progressions",
    "calculate_synastry",
]


def _build_summary(
    planets_by_id: Dict[str, PlanetPosition],
    is_day_chart: bool,
    lang: LanguageCode = "tr",
) -> ElementModalitySummary:
    elements: Dict[str, int] = {k: 0 for k in get_element_keys(lang)}
    modalities: Dict[str, int] = {k: 0 for k in get_modality_keys(lang)}

    for pid in CLASSICAL_MODERN_PLANET_IDS:
        pos = planets_by_id[pid]
        elements[pos.element] += 1
        modalities[pos.modality] += 1

    dominant_element = max(elements.items(), key=lambda kv: kv[1])[0]
    dominant_modality = max(modalities.items(), key=lambda kv: kv[1])[0]

    return ElementModalitySummary(
        elements=elements,
        modalities=modalities,
        dominant_element=dominant_element,
        dominant_modality=dominant_modality,
        is_day_chart=is_day_chart,
        sect_tr=get_sect_label(is_day_chart, lang),
    )


def calculate_natal_chart(
    birth: BirthDataInput,
    resolved_utc_offset: float,
    resolved_std_offset: float = 0.0,
    resolved_dst_offset: float = 0.0,
    resolved_timezone_summary: str = "",
) -> NatalChartResponse:
    """Calculate the complete localized natal astrological chart using Swiss Ephemeris."""
    lang = normalize_lang(birth.lang)
    jd_ut, utc_dt = datetime_to_jd_ut(birth.date, birth.time, resolved_utc_offset)
    cusps, ascmc, hsys_code = calc_houses(
        jd_ut, birth.latitude, birth.longitude, birth.house_system
    )

    asc_lon = ascmc[0]
    mc_lon = ascmc[1]
    vertex_lon = ascmc[3]
    dsc_lon = normalize_lon(asc_lon + 180.0)

    planets = compute_swe_planets(
        jd_ut=jd_ut,
        true_node=birth.true_node,
        primary_cusps=cusps,
        lang=lang,
    )

    by_id = {p.id: p for p in planets}
    sun_lon = by_id["Sun"].longitude
    moon_lon = by_id["Moon"].longitude
    is_day_chart = is_day_chart_from_longitudes(sun_lon, asc_lon)

    pof_lon = calculate_part_of_fortune_longitude(
        asc_lon, sun_lon, moon_lon, is_day_chart
    )
    pof_pos = build_planet_position(
        planet_id="PartOfFortune",
        longitude=pof_lon,
        house=find_house_for_longitude(pof_lon, cusps),
        lang=lang,
    )
    vertex_pos = build_planet_position(
        planet_id="Vertex",
        longitude=vertex_lon,
        house=find_house_for_longitude(vertex_lon, cusps),
        lang=lang,
    )
    planets.extend([pof_pos, vertex_pos])
    by_id["PartOfFortune"] = pof_pos
    by_id["Vertex"] = vertex_pos

    ascendant = build_planet_position(
        planet_id="ASC",
        longitude=asc_lon,
        house=find_house_for_longitude(asc_lon, cusps),
        lang=lang,
    )
    midheaven = build_planet_position(
        planet_id="MC",
        longitude=mc_lon,
        house=find_house_for_longitude(mc_lon, cusps),
        lang=lang,
    )

    aspect_points = [p for p in planets if p.id != "SouthNode"] + [ascendant, midheaven]
    aspects = calculate_natal_aspects(aspect_points, include_minor=True, lang=lang)

    planet_lons_map = {p.id: p.longitude for p in planets}
    arabic_parts = calculate_arabic_parts(
        asc_lon=asc_lon,
        dsc_lon=dsc_lon,
        planet_longitudes=planet_lons_map,
        cusps=cusps,
        is_day_chart=is_day_chart,
        lang=lang,
    )

    star_targets = [
        p for p in planets if p.id not in ("SouthNode", "PartOfFortune", "Vertex")
    ] + [ascendant, midheaven]
    fixed_stars = calculate_fixed_star_conjunctions(
        jd_ut, star_targets, max_orb=1.2, lang=lang
    )

    tz_summary = resolved_timezone_summary or f"UTC{resolved_utc_offset:+g}"

    return NatalChartResponse(
        input=birth,
        resolved_utc_offset=resolved_utc_offset,
        resolved_std_offset=resolved_std_offset,
        resolved_dst_offset=resolved_dst_offset,
        resolved_timezone_summary=tz_summary,
        utc_datetime_iso=utc_dt.strftime("%Y-%m-%dT%H:%M:%SZ"),
        julian_day_ut=jd_ut,
        house_system_name_tr=get_house_system_name(hsys_code, lang),
        is_day_chart=is_day_chart,
        ascendant=ascendant,
        midheaven=midheaven,
        planets=planets,
        houses=build_house_cusps(cusps, lang=lang),
        aspects=aspects,
        arabic_parts=arabic_parts,
        fixed_stars=fixed_stars,
        summary=_build_summary(by_id, is_day_chart, lang=lang),
    )


def calculate_quick_preview(
    birth: BirthDataInput,
    resolved_utc_offset: float,
    resolved_timezone_summary: str = "",
) -> QuickPreviewResponse:
    """Ultra-fast (<1ms) live preview of ASC, Sun, Moon, and MC while the user types birth inputs."""
    lang = normalize_lang(birth.lang)
    jd_ut, _ = datetime_to_jd_ut(birth.date, birth.time, resolved_utc_offset)
    cusps, ascmc, _ = calc_houses(
        jd_ut, birth.latitude, birth.longitude, birth.house_system
    )
    asc_lon = ascmc[0]
    mc_lon = ascmc[1]

    luminaries = compute_swe_planets(
        jd_ut=jd_ut,
        true_node=birth.true_node,
        primary_cusps=cusps,
        planet_ids=("Sun", "Moon"),
        include_south_node=False,
        lang=lang,
    )
    lum_map = {p.id: p for p in luminaries}
    sun = lum_map["Sun"]
    moon = lum_map["Moon"]
    is_day = is_day_chart_from_longitudes(sun.longitude, asc_lon)

    ascendant = build_planet_position(
        planet_id="ASC",
        longitude=asc_lon,
        house=find_house_for_longitude(asc_lon, cusps),
        lang=lang,
    )
    midheaven = build_planet_position(
        planet_id="MC",
        longitude=mc_lon,
        house=find_house_for_longitude(mc_lon, cusps),
        lang=lang,
    )
    tz_summary = resolved_timezone_summary or f"UTC{resolved_utc_offset:+g}"

    return QuickPreviewResponse(
        ascendant=ascendant,
        sun=sun,
        moon=moon,
        midheaven=midheaven,
        is_day_chart=is_day,
        sect_tr=get_sect_label(is_day, lang),
        resolved_utc_offset=resolved_utc_offset,
        resolved_timezone_summary=tz_summary,
    )

