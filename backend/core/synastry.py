"""Synastry (relationship compatibility) calculations: house overlays, inter-aspects, highlights & score (TR/EN/FR)."""

from __future__ import annotations

from typing import Dict, List, Literal, Sequence, Tuple

from backend.core.aspects import calculate_cross_aspects
from backend.core.constants import (
    CLASSICAL_MODERN_PLANET_IDS,
    ELEMENTS_I18N,
    ZODIAC_SIGNS,
    build_planet_position,
    find_house_for_longitude,
    normalize_lang,
)
from backend.schemas import (
    AspectItem,
    LanguageCode,
    NatalChartResponse,
    PlanetPosition,
    SynastryHighlight,
    SynastryRequest,
    SynastryResponse,
    SynastrySummary,
)

HighlightCategory = Literal[
    "romance_attraction",
    "emotional_harmony",
    "soul_karmic",
    "communication_mind",
    "growth_challenge",
]

_SYNASTRY_ORB_LABELS: Dict[LanguageCode, Dict[str, str]] = {
    "tr": {
        "tight": "Hassas 2° Orb (Ana Açılar)",
        "tight_minor": "Hassas 2° Ana / 1.2° Küçük Açılar",
        "standard": "Standart 4.5° Orb (Ana Açılar)",
        "standard_minor": "Standart 4.5° Ana / 2° Küçük Açılar",
    },
    "en": {
        "tight": "Tight 2° Orb (Major Aspects)",
        "tight_minor": "Tight 2° Major / 1.2° Minor Aspects",
        "standard": "Standard 4.5° Orb (Major Aspects)",
        "standard_minor": "Standard 4.5° Major / 2° Minor Aspects",
    },
    "fr": {
        "tight": "Orbe Serré 2° (Aspects Majeurs)",
        "tight_minor": "Orbe Serré 2° Majeurs / 1.2° Mineurs",
        "standard": "Orbe Standard 4.5° (Aspects Majeurs)",
        "standard_minor": "Orbe Standard 4.5° Majeurs / 2° Mineurs",
    },
}

_PLANET_WEIGHT: Dict[str, float] = {
    "Sun": 1.35,
    "Moon": 1.40,
    "Venus": 1.45,
    "Mars": 1.30,
    "Mercury": 1.15,
    "ASC": 1.35,
    "MC": 1.05,
    "NorthNode": 1.20,
    "Jupiter": 1.15,
    "Saturn": 1.10,
    "Pluto": 1.15,
    "Neptune": 1.00,
    "Uranus": 0.95,
    "Chiron": 0.95,
    "Vertex": 1.05,
    "Lilith": 0.85,
}


def _overlay_houses(
    source_chart: NatalChartResponse,
    target_chart: NatalChartResponse,
    lang: LanguageCode,
) -> List[PlanetPosition]:
    """Place source_chart planets + ASC/MC into target_chart houses, keeping own house as secondary_house."""
    target_cusps = [h.longitude for h in target_chart.houses]
    source_points = list(source_chart.planets) + [source_chart.ascendant, source_chart.midheaven]
    overlaid: List[PlanetPosition] = []

    for pt in source_points:
        overlaid.append(
            build_planet_position(
                planet_id=pt.id,
                longitude=pt.longitude,
                house=find_house_for_longitude(pt.longitude, target_cusps),
                latitude=pt.latitude,
                speed=pt.speed,
                secondary_house=pt.house,
                lang=lang,
            )
        )
    return overlaid


def _classify_highlight(aspect: AspectItem) -> HighlightCategory:
    pair = {aspect.point1_id, aspect.point2_id}

    if aspect.nature == "hard":
        if pair & {"Saturn", "Pluto", "Uranus", "Mars", "Chiron"}:
            return "growth_challenge"

    if pair & {"Venus", "Mars"} and pair <= {"Venus", "Mars", "Sun", "Pluto", "ASC", "Vertex", "Lilith"}:
        return "romance_attraction"

    if "Moon" in pair and pair <= {"Sun", "Moon", "Venus", "Jupiter", "Neptune", "ASC"}:
        return "emotional_harmony"

    if pair & {"NorthNode", "Vertex", "Chiron"} or ("Saturn" in pair and pair <= {"Saturn", "Sun", "Moon", "Venus", "ASC"}):
        return "soul_karmic"

    if "Mercury" in pair or ("Jupiter" in pair and pair <= {"Jupiter", "Sun", "ASC", "MC"}):
        return "communication_mind"

    if aspect.nature == "hard" or aspect.aspect_type == "Quincunx":
        return "growth_challenge"

    if pair & {"Sun", "ASC"} and pair & {"Venus", "Mars", "Pluto"}:
        return "romance_attraction"

    if "Moon" in pair:
        return "emotional_harmony"

    return "soul_karmic" if pair & {"Neptune", "Pluto", "Saturn"} else "communication_mind"


def _aspect_priority_score(aspect: AspectItem, max_orb: float) -> float:
    w1 = _PLANET_WEIGHT.get(aspect.point1_id, 0.8)
    w2 = _PLANET_WEIGHT.get(aspect.point2_id, 0.8)
    tightness = max(0.05, 1.0 - (aspect.orb / max(max_orb, 0.5)))
    bonus = 1.15 if aspect.aspect_type == "Conjunction" else (1.05 if aspect.nature == "soft" else 1.0)
    return w1 * w2 * tightness * bonus


def _highlight_copy(
    category: HighlightCategory,
    aspect: AspectItem,
    name1: str,
    name2: str,
    lang: LanguageCode,
) -> Tuple[str, str]:
    p2_name = aspect.point1_tr  # Person 2 (Outer)
    p1_name = aspect.point2_tr  # Person 1 (Inner)
    asp_name = aspect.aspect_tr
    orb_str = aspect.formatted_orb

    if lang == "en":
        titles: Dict[HighlightCategory, str] = {
            "romance_attraction": f"Magnetic Spark: {p2_name} {aspect.aspect_symbol} {p1_name}",
            "emotional_harmony": f"Emotional Bond: {p2_name} {aspect.aspect_symbol} {p1_name}",
            "soul_karmic": f"Karmic & Soul Tie: {p2_name} {aspect.aspect_symbol} {p1_name}",
            "communication_mind": f"Mental Flow: {p2_name} {aspect.aspect_symbol} {p1_name}",
            "growth_challenge": f"Growth Catalyst: {p2_name} {aspect.aspect_symbol} {p1_name}",
        }
        tone = (
            "intense fusion"
            if aspect.aspect_type == "Conjunction"
            else ("supportive flow" if aspect.nature == "soft" else "dynamic tension")
        )
        bodies: Dict[HighlightCategory, str] = {
            "romance_attraction": (
                f"{name2}'s {p2_name} forms a {asp_name} ({orb_str}) to {name1}'s {p1_name}, creating a {tone} "
                f"that heightens romantic chemistry, mutual desire, and physical warmth."
            ),
            "emotional_harmony": (
                f"{name2}'s {p2_name} in {asp_name} ({orb_str}) with {name1}'s {p1_name} builds a {tone} "
                f"around emotional safety, empathy, and feeling naturally understood."
            ),
            "soul_karmic": (
                f"With {name2}'s {p2_name} making a {asp_name} ({orb_str}) to {name1}'s {p1_name}, this {tone} "
                f"signals meaningful timing, shared life lessons, and lasting commitment potential."
            ),
            "communication_mind": (
                f"{name2}'s {p2_name} forms a {asp_name} ({orb_str}) to {name1}'s {p1_name}, sparking a {tone} "
                f"in dialogue, shared curiosity, and everyday problem-solving."
            ),
            "growth_challenge": (
                f"{name2}'s {p2_name} in {asp_name} ({orb_str}) with {name1}'s {p1_name} introduces {tone} "
                f"that pushes both partners beyond comfort zones toward deeper maturity."
            ),
        }
        return titles[category], bodies[category]

    if lang == "fr":
        titles_fr: Dict[HighlightCategory, str] = {
            "romance_attraction": f"Élan Magnétique : {p2_name} {aspect.aspect_symbol} {p1_name}",
            "emotional_harmony": f"Lien Émotionnel : {p2_name} {aspect.aspect_symbol} {p1_name}",
            "soul_karmic": f"Lien d'Âme & Karmique : {p2_name} {aspect.aspect_symbol} {p1_name}",
            "communication_mind": f"Entente Mentale : {p2_name} {aspect.aspect_symbol} {p1_name}",
            "growth_challenge": f"Défi d'Évolution : {p2_name} {aspect.aspect_symbol} {p1_name}",
        }
        tone_fr = (
            "une fusion intense"
            if aspect.aspect_type == "Conjunction"
            else ("un courant harmonieux" if aspect.nature == "soft" else "une tension stimulante")
        )
        bodies_fr: Dict[HighlightCategory, str] = {
            "romance_attraction": (
                f"Le {p2_name} de {name2} forme un(e) {asp_name} ({orb_str}) avec le {p1_name} de {name1}, "
                f"créant {tone_fr} qui amplifie l'attirance amoureuse et la chaleur du lien."
            ),
            "emotional_harmony": (
                f"Le {p2_name} de {name2} en {asp_name} ({orb_str}) avec le {p1_name} de {name1} nourrit "
                f"{tone_fr} fait de sécurité affective, d'écoute et de résonance intuitive."
            ),
            "soul_karmic": (
                f"L'aspect {asp_name} ({orb_str}) entre le {p2_name} de {name2} et le {p1_name} de {name1} "
                f"apporte {tone_fr} porteur de leçons partagées et d'engagement durable."
            ),
            "communication_mind": (
                f"Le {p2_name} de {name2} en {asp_name} ({orb_str}) avec le {p1_name} de {name1} stimule "
                f"{tone_fr} dans les échanges, la curiosité commune et les projets du quotidien."
            ),
            "growth_challenge": (
                f"Le {p2_name} de {name2} en {asp_name} ({orb_str}) avec le {p1_name} de {name1} génère "
                f"{tone_fr} qui invite chacun à dépasser ses automatismes pour grandir ensemble."
            ),
        }
        return titles_fr[category], bodies_fr[category]

    # Turkish ('tr')
    titles_tr: Dict[HighlightCategory, str] = {
        "romance_attraction": f"Çekim ve Tutku: {p2_name} {aspect.aspect_symbol} {p1_name}",
        "emotional_harmony": f"Duygusal Uyum: {p2_name} {aspect.aspect_symbol} {p1_name}",
        "soul_karmic": f"Karmik ve Ruhsal Bağ: {p2_name} {aspect.aspect_symbol} {p1_name}",
        "communication_mind": f"Zihinsel Akış: {p2_name} {aspect.aspect_symbol} {p1_name}",
        "growth_challenge": f"Dönüşüm ve Gelişim Sınavı: {p2_name} {aspect.aspect_symbol} {p1_name}",
    }
    tone_tr = (
        "güçlü bir birleşim"
        if aspect.aspect_type == "Conjunction"
        else ("destekleyici bir akış" if aspect.nature == "soft" else "dinamik bir gerilim")
    )
    bodies_tr: Dict[HighlightCategory, str] = {
        "romance_attraction": (
            f"{name2}'in {p2_name} noktası, {name1}'in {p1_name} noktasıyla {asp_name} ({orb_str}) yaparak "
            f"romantik çekimi, arzuyu ve sıcaklığı yükselten {tone_tr} oluşturuyor."
        ),
        "emotional_harmony": (
            f"{name2}'in {p2_name} noktası ile {name1}'in {p1_name} noktası arasındaki {asp_name} ({orb_str}) "
            f"açısı, duygusal güven ve empatiyi besleyen {tone_tr} sağlıyor."
        ),
        "soul_karmic": (
            f"{name2}'in {p2_name} ile {name1}'in {p1_name} arasındaki {asp_name} ({orb_str}) teması, "
            f"ortak kader dersleri ve kalıcı bağ potansiyeli taşıyan {tone_tr} işaret ediyor."
        ),
        "communication_mind": (
            f"{name2}'in {p2_name} ile {name1}'in {p1_name} arasındaki {asp_name} ({orb_str}) açısı, "
            f"iletişimi, ortak merakı ve günlük uyumu canlı tutan {tone_tr} sunuyor."
        ),
        "growth_challenge": (
            f"{name2}'in {p2_name} ile {name1}'in {p1_name} arasındaki {asp_name} ({orb_str}) teması, "
            f"her iki tarafı da konfor alanının ötesinde olgunlaştıran {tone_tr} getiriyor."
        ),
    }
    return titles_tr[category], bodies_tr[category]


def _build_highlights(
    inter_aspects: Sequence[AspectItem],
    max_orb: float,
    name1: str,
    name2: str,
    lang: LanguageCode,
    limit: int = 8,
) -> List[SynastryHighlight]:
    """Select up to `limit` (targeting 6-10) diverse, high-impact synastry highlights."""
    scored: List[Tuple[float, HighlightCategory, AspectItem]] = []
    for asp in inter_aspects:
        cat = _classify_highlight(asp)
        score = _aspect_priority_score(asp, max_orb)
        scored.append((score, cat, asp))

    scored.sort(key=lambda item: item[0], reverse=True)

    selected: List[Tuple[HighlightCategory, AspectItem]] = []
    used_indices = set()
    categories_order: Tuple[HighlightCategory, ...] = (
        "romance_attraction",
        "emotional_harmony",
        "soul_karmic",
        "communication_mind",
        "growth_challenge",
    )

    # First pass: ensure category diversity (1 top pick per category when available)
    for target_cat in categories_order:
        for idx, (_, cat, asp) in enumerate(scored):
            if idx not in used_indices and cat == target_cat:
                selected.append((cat, asp))
                used_indices.add(idx)
                break

    # Second pass: fill remaining slots up to `limit` by highest priority score
    for idx, (_, cat, asp) in enumerate(scored):
        if len(selected) >= limit:
            break
        if idx not in used_indices:
            selected.append((cat, asp))
            used_indices.add(idx)

    # Order selected highlights by tightest orb for crisp reading
    selected.sort(key=lambda item: item[1].orb)

    highlights: List[SynastryHighlight] = []
    for cat, asp in selected:
        title, desc = _highlight_copy(cat, asp, name1, name2, lang)
        highlights.append(
            SynastryHighlight(
                category=cat,
                title=title,
                aspect=asp,
                description=desc,
            )
        )
    return highlights


def _dominant_element_key(chart: NatalChartResponse) -> str:
    counts: Dict[str, int] = {"fire": 0, "earth": 0, "air": 0, "water": 0}
    by_id = {p.id: p for p in chart.planets}
    for pid in CLASSICAL_MODERN_PLANET_IDS:
        pos = by_id.get(pid)
        if pos is not None:
            ekey = ZODIAC_SIGNS[pos.sign_index]["element_key"]
            counts[ekey] += 1
    return max(counts.items(), key=lambda kv: kv[1])[0]


def _element_harmony_note(
    chart1: NatalChartResponse,
    chart2: NatalChartResponse,
    lang: LanguageCode,
) -> str:
    e1 = _dominant_element_key(chart1)
    e2 = _dominant_element_key(chart2)
    e1_name = ELEMENTS_I18N[e1][lang]
    e2_name = ELEMENTS_I18N[e2][lang]
    pair = {e1, e2}
    same = e1 == e2
    complementary = pair in ({"fire", "air"}, {"earth", "water"})

    if lang == "en":
        if same:
            return (
                f"Both charts share a dominant {e1_name} temperament, creating immediate instinctual resonance "
                f"and similar pacing—just remember to invite complementary perspectives."
            )
        if complementary:
            return (
                f"{chart1.input.name} ({e1_name}) and {chart2.input.name} ({e2_name}) combine naturally "
                f"complementary elements, balancing each other's energy with ease."
            )
        return (
            f"{chart1.input.name} ({e1_name}) and {chart2.input.name} ({e2_name}) bring contrasting "
            f"elemental styles that spark curiosity and teach new emotional and practical habits."
        )

    if lang == "fr":
        if same:
            return (
                f"Vos deux thèmes partagent une dominante {e1_name}, offrant une compréhension instinctive "
                f"et un rythme naturel similaire, tout en gagnant à accueillir la nuance."
            )
        if complementary:
            return (
                f"{chart1.input.name} ({e1_name}) et {chart2.input.name} ({e2_name}) associent des éléments "
                f"naturellement complémentaires qui s'équilibrent et se soutiennent mutuellement."
            )
        return (
            f"{chart1.input.name} ({e1_name}) et {chart2.input.name} ({e2_name}) unissent des tempéraments "
            f"contrastés qui stimulent la curiosité et encouragent une complémentarité consciente."
        )

    # Turkish ('tr')
    if same:
        return (
            f"İki harita da baskın {e1_name} elementini paylaşıyor; bu durum doğal bir hız uyumu ve "
            f"içgüdüsel bir anlaşma zemini sağlarken farklı bakış açılarına alan açmak denge katar."
        )
    if complementary:
        return (
            f"{chart1.input.name} ({e1_name}) ve {chart2.input.name} ({e2_name}) doğal olarak birbirini "
            f"besleyen uyumlu elementlerle enerjiyi dengeli biçimde büyütüyor."
        )
    return (
        f"{chart1.input.name} ({e1_name}) ve {chart2.input.name} ({e2_name}) farklı element mizaçlarını "
        f"bir araya getirerek birbirine yeni bakış açıları ve deneyim alanları kazandırıyor."
    )


def _compute_compatibility_score(inter_aspects: Sequence[AspectItem], max_orb: float) -> int:
    """Compute a balanced 45..96 compatibility index weighted by orb tightness and planetary importance."""
    net = 0.0
    for asp in inter_aspects:
        w = (_PLANET_WEIGHT.get(asp.point1_id, 0.8) + _PLANET_WEIGHT.get(asp.point2_id, 0.8)) * 0.5
        tightness = max(0.2, 1.0 - (asp.orb / max(max_orb, 0.5)))
        if asp.aspect_type == "Conjunction":
            pair = {asp.point1_id, asp.point2_id}
            # Hard-planet conjunctions carry both magnetism and friction
            net += (1.1 if pair & {"Saturn", "Pluto"} else 2.2) * w * tightness
        elif asp.nature == "soft":
            net += 2.0 * w * tightness
        elif asp.nature == "hard":
            net -= 1.25 * w * tightness
        else:
            net += 0.2 * w * tightness

    raw = int(round(68.0 + net * 1.45))
    return max(45, min(96, raw))


def calculate_synastry(
    req: SynastryRequest,
    chart1: NatalChartResponse,
    chart2: NatalChartResponse,
) -> SynastryResponse:
    """Compute localized synastry overlays, inter-aspects, highlights, and compatibility summary."""
    lang = normalize_lang(req.lang)

    if req.orb_mode == "tight":
        orb_used = 2.0
        minor_orb = 1.2
        label_key = "tight_minor" if req.include_minor_aspects else "tight"
    else:
        orb_used = 4.5
        minor_orb = 2.0
        label_key = "standard_minor" if req.include_minor_aspects else "standard"

    orb_label_tr = _SYNASTRY_ORB_LABELS[lang][label_key]

    p2_in_p1 = _overlay_houses(chart2, chart1, lang=lang)
    p1_in_p2 = _overlay_houses(chart1, chart2, lang=lang)

    excluded_for_aspects = ("SouthNode", "PartOfFortune")
    p2_points = [p for p in p2_in_p1 if p.id not in excluded_for_aspects]
    p1_points = [p for p in p1_in_p2 if p.id not in excluded_for_aspects]

    inter_aspects = calculate_cross_aspects(
        moving_points=p2_points,
        target_points=p1_points,
        include_minor=req.include_minor_aspects,
        orb_override=orb_used,
        minor_orb_override=minor_orb,
        targets_are_stationary=True,
        static_comparison=True,
        excluded_moving_ids=excluded_for_aspects,
        excluded_target_ids=excluded_for_aspects,
        lang=lang,
    )

    highlights = _build_highlights(
        inter_aspects=inter_aspects,
        max_orb=orb_used,
        name1=chart1.input.name,
        name2=chart2.input.name,
        lang=lang,
        limit=8,
    )

    harmonious_count = sum(1 for a in inter_aspects if a.nature == "soft")
    challenging_count = sum(1 for a in inter_aspects if a.nature == "hard")
    conjunction_count = sum(1 for a in inter_aspects if a.aspect_type == "Conjunction")
    tight_aspects_count = sum(1 for a in inter_aspects if a.orb <= 1.5)

    summary = SynastrySummary(
        harmonious_count=harmonious_count,
        challenging_count=challenging_count,
        conjunction_count=conjunction_count,
        tight_aspects_count=tight_aspects_count,
        compatibility_score=_compute_compatibility_score(inter_aspects, orb_used),
        element_harmony_note=_element_harmony_note(chart1, chart2, lang=lang),
    )

    return SynastryResponse(
        chart1=chart1,
        chart2=chart2,
        orb_used=orb_used,
        orb_label_tr=orb_label_tr,
        person2_in_person1_houses=p2_in_p1,
        person1_in_person2_houses=p1_in_p2,
        inter_aspects=inter_aspects,
        highlights=highlights,
        summary=summary,
    )
