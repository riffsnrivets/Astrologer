"""Secondary Progressions (1 solar day = 1 tropical year) calculations (TR/EN/FR i18n)."""

from __future__ import annotations

from backend.core.arabic_parts import calculate_part_of_fortune_longitude
from backend.core.aspects import calculate_cross_aspects, calculate_natal_aspects
from backend.core.constants import (
    TROPICAL_YEAR_DAYS,
    build_house_cusps,
    build_planet_position,
    calc_houses,
    compute_swe_planets,
    datetime_to_jd_ut,
    find_house_for_longitude,
    is_day_chart_from_longitudes,
    jd_ut_to_datetime,
    normalize_lang,
)
from backend.schemas import (
    NatalChartResponse,
    ProgressionRequest,
    ProgressionResponse,
)


def calculate_progressions(
    req: ProgressionRequest,
    natal_chart: NatalChartResponse,
) -> ProgressionResponse:
    """Compute localized Secondary Progressions for req.target_date against natal_chart."""
    lang = normalize_lang(req.lang)
    natal_input = natal_chart.input
    jd_natal_ut = natal_chart.julian_day_ut
    jd_target_ut, _ = datetime_to_jd_ut(
        req.target_date,
        natal_input.time,
        natal_chart.resolved_utc_offset,
    )

    age_days = jd_target_ut - jd_natal_ut
    age_years = age_days / TROPICAL_YEAR_DAYS
    jd_prog_ut = jd_natal_ut + age_years

    natal_cusps = [h.longitude for h in natal_chart.houses]
    prog_cusps, prog_ascmc, _ = calc_houses(
        jd_prog_ut,
        natal_input.latitude,
        natal_input.longitude,
        natal_input.house_system,
    )

    prog_asc_lon = prog_ascmc[0]
    prog_mc_lon = prog_ascmc[1]
    prog_vertex_lon = prog_ascmc[3]

    prog_planets = compute_swe_planets(
        jd_ut=jd_prog_ut,
        true_node=natal_input.true_node,
        primary_cusps=natal_cusps,
        secondary_cusps=prog_cusps,
        lang=lang,
    )

    by_id = {p.id: p for p in prog_planets}
    prog_sun_lon = by_id["Sun"].longitude
    prog_moon_lon = by_id["Moon"].longitude
    prog_is_day = is_day_chart_from_longitudes(prog_sun_lon, prog_asc_lon)
    prog_pof_lon = calculate_part_of_fortune_longitude(
        prog_asc_lon, prog_sun_lon, prog_moon_lon, prog_is_day
    )

    prog_planets.append(
        build_planet_position(
            planet_id="PartOfFortune",
            longitude=prog_pof_lon,
            house=find_house_for_longitude(prog_pof_lon, natal_cusps),
            secondary_house=find_house_for_longitude(prog_pof_lon, prog_cusps),
            lang=lang,
        )
    )
    prog_planets.append(
        build_planet_position(
            planet_id="Vertex",
            longitude=prog_vertex_lon,
            house=find_house_for_longitude(prog_vertex_lon, natal_cusps),
            secondary_house=find_house_for_longitude(prog_vertex_lon, prog_cusps),
            lang=lang,
        )
    )

    prog_asc = build_planet_position(
        planet_id="ASC",
        longitude=prog_asc_lon,
        house=find_house_for_longitude(prog_asc_lon, natal_cusps),
        secondary_house=1,
        lang=lang,
    )
    prog_mc = build_planet_position(
        planet_id="MC",
        longitude=prog_mc_lon,
        house=find_house_for_longitude(prog_mc_lon, natal_cusps),
        secondary_house=find_house_for_longitude(prog_mc_lon, prog_cusps),
        lang=lang,
    )

    prog_aspect_points = [
        p for p in prog_planets if p.id not in ("SouthNode", "PartOfFortune", "Vertex")
    ] + [prog_asc, prog_mc]

    natal_aspect_points = [
        p for p in natal_chart.planets if p.id not in ("SouthNode", "Vertex")
    ] + [natal_chart.ascendant, natal_chart.midheaven]

    aspects_to_natal = calculate_cross_aspects(
        moving_points=prog_aspect_points,
        target_points=natal_aspect_points,
        include_minor=False,
        orb_override=1.5,
        targets_are_stationary=True,
        lang=lang,
    )

    progressed_internal_aspects = calculate_natal_aspects(
        points=prog_aspect_points,
        include_minor=False,
        orb_override=1.5,
        lang=lang,
    )

    ephem_dt = jd_ut_to_datetime(jd_prog_ut)

    return ProgressionResponse(
        target_date=req.target_date,
        ephemeris_date_ut=ephem_dt.strftime("%Y-%m-%dT%H:%M:%SZ"),
        age_years=round(age_years, 4),
        progressed_ascendant=prog_asc,
        progressed_midheaven=prog_mc,
        progressed_planets=prog_planets,
        progressed_houses=build_house_cusps(prog_cusps, lang=lang),
        aspects_to_natal=aspects_to_natal,
        progressed_internal_aspects=progressed_internal_aspects,
    )
