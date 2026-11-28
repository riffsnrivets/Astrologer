"""Classical Hellenistic & Medieval Arabic Parts (Lots) with Day/Night sect reversal (TR/EN/FR i18n)."""

from __future__ import annotations

from typing import Dict, List, Sequence

from backend.core.constants import (
    find_house_for_longitude,
    normalize_lang,
    normalize_lon,
    sign_info_from_lon,
)
from backend.schemas import ArabicPartItem, LanguageCode


def calculate_part_of_fortune_longitude(
    asc_lon: float,
    sun_lon: float,
    moon_lon: float,
    is_day_chart: bool,
) -> float:
    """Calculate Part of Fortune longitude using Day (ASC + Moon - Sun) / Night (ASC + Sun - Moon)."""
    if is_day_chart:
        return normalize_lon(asc_lon + moon_lon - sun_lon)
    return normalize_lon(asc_lon + sun_lon - moon_lon)


def _build_part(
    part_id: str,
    name_tr: str,
    formula_tr: str,
    meaning_tr: str,
    longitude: float,
    cusps: Sequence[float],
    lang: LanguageCode = "tr",
) -> ArabicPartItem:
    norm_lang = normalize_lang(lang)
    norm_lon = normalize_lon(longitude)
    sign_info, deg_in_sign, formatted_deg = sign_info_from_lon(norm_lon, lang=norm_lang)
    house = find_house_for_longitude(norm_lon, cusps)
    return ArabicPartItem(
        id=part_id,
        name_tr=name_tr,
        formula_tr=formula_tr,
        meaning_tr=meaning_tr,
        longitude=round(norm_lon, 6),
        sign_index=sign_info["sign_index"],
        sign_tr=sign_info["sign_tr"],
        sign_symbol=sign_info["sign_symbol"],
        degree_in_sign=round(deg_in_sign, 6),
        formatted_deg=formatted_deg,
        house=house,
    )


_PART_TEXTS: Dict[str, Dict[LanguageCode, Dict[str, str]]] = {
    "part_of_fortune": {
        "tr": {
            "name": "Şans Noktası (Pars Fortunae)",
            "day": "ASC + Ay - Güneş (Gündüz formülü)",
            "night": "ASC + Güneş - Ay (Gece formülü)",
            "meaning": "Maddi refah, fiziksel canlılık, doğal şans ve hayatın somut akışını destekleyen alan.",
        },
        "en": {
            "name": "Part of Fortune (Pars Fortunae)",
            "day": "ASC + Moon - Sun (Day formula)",
            "night": "ASC + Sun - Moon (Night formula)",
            "meaning": "Material prosperity, physical vitality, natural flow of luck, and tangible worldly support.",
        },
        "fr": {
            "name": "Part de Fortune (Pars Fortunae)",
            "day": "ASC + Lune - Soleil (Formule diurne)",
            "night": "ASC + Soleil - Lune (Formule nocturne)",
            "meaning": "Prospérité matérielle, vitalité physique, chance naturelle et soutien concret dans la vie.",
        },
    },
    "part_of_spirit": {
        "tr": {
            "name": "Ruh Noktası (Pars Spiritus)",
            "day": "ASC + Güneş - Ay (Gündüz formülü)",
            "night": "ASC + Ay - Güneş (Gece formülü)",
            "meaning": "Bilinçli irade, yaşam amacı, zihinsel yönelim ve özgür seçimlerin odaklandığı alan.",
        },
        "en": {
            "name": "Part of Spirit (Pars Spiritus)",
            "day": "ASC + Sun - Moon (Day formula)",
            "night": "ASC + Moon - Sun (Night formula)",
            "meaning": "Conscious will, life purpose, mental direction, and the sphere of intentional choices.",
        },
        "fr": {
            "name": "Part de l'Esprit (Pars Spiritus)",
            "day": "ASC + Soleil - Lune (Formule diurne)",
            "night": "ASC + Lune - Soleil (Formule nocturne)",
            "meaning": "Volonté consciente, but de vie, orientation mentale et domaine des choix délibérés.",
        },
    },
    "part_of_eros": {
        "tr": {
            "name": "Eros Noktası (Aşk ve İstek)",
            "day": "ASC + Venüs - Ruh Noktası (Gündüz formülü)",
            "night": "ASC + Ruh Noktası - Venüs (Gece formülü)",
            "meaning": "Romantik çekim, tutku, derin arzular ve yaratıcı yaşam enerjisinin ifadesi.",
        },
        "en": {
            "name": "Part of Eros (Love & Desire)",
            "day": "ASC + Venus - Part of Spirit (Day formula)",
            "night": "ASC + Part of Spirit - Venus (Night formula)",
            "meaning": "Romantic attraction, passion, heartfelt desires, and creative life-force expression.",
        },
        "fr": {
            "name": "Part d'Éros (Amour & Désir)",
            "day": "ASC + Vénus - Part de l'Esprit (Formule diurne)",
            "night": "ASC + Part de l'Esprit - Vénus (Formule nocturne)",
            "meaning": "Attirance romantique, passion, désirs profonds et expression de l'énergie créatrice.",
        },
    },
    "part_of_victory": {
        "tr": {
            "name": "Kariyer ve Başarı Noktası (Zafer)",
            "day": "ASC + Jüpiter - Ruh Noktası (Gündüz formülü)",
            "night": "ASC + Ruh Noktası - Jüpiter (Gece formülü)",
            "meaning": "Toplumsal yükseliş, başarı, ödüller ve emeklerin karşılığının alındığı alan.",
        },
        "en": {
            "name": "Part of Victory (Career & Success)",
            "day": "ASC + Jupiter - Part of Spirit (Day formula)",
            "night": "ASC + Part of Spirit - Jupiter (Night formula)",
            "meaning": "Social advancement, achievement, rewards, and where sustained efforts bear fruit.",
        },
        "fr": {
            "name": "Part de Victoire (Carrière & Réussite)",
            "day": "ASC + Jupiter - Part de l'Esprit (Formule diurne)",
            "night": "ASC + Part de l'Esprit - Jupiter (Formule nocturne)",
            "meaning": "Élévation sociale, réussite, récompenses et domaine où les efforts portent leurs fruits.",
        },
    },
    "part_of_courage": {
        "tr": {
            "name": "Cesaret Noktası",
            "day": "ASC + Şans Noktası - Mars (Gündüz formülü)",
            "night": "ASC + Mars - Şans Noktası (Gece formülü)",
            "meaning": "Atılganlık, mücadele gücü, risk alma ve zorlukların üstesinden gelme potansiyeli.",
        },
        "en": {
            "name": "Part of Courage",
            "day": "ASC + Part of Fortune - Mars (Day formula)",
            "night": "ASC + Mars - Part of Fortune (Night formula)",
            "meaning": "Boldness, fighting spirit, willingness to take risks, and overcoming obstacles.",
        },
        "fr": {
            "name": "Part de Courage",
            "day": "ASC + Part de Fortune - Mars (Formule diurne)",
            "night": "ASC + Mars - Part de Fortune (Formule nocturne)",
            "meaning": "Audace, combativité, prise d'initiative et capacité à surmonter les obstacles.",
        },
    },
    "part_of_necessity": {
        "tr": {
            "name": "Zorunluluk ve Kader Noktası",
            "day": "ASC + Şans Noktası - Merkür (Gündüz formülü)",
            "night": "ASC + Merkür - Şans Noktası (Gece formülü)",
            "meaning": "Karmik bağlar, kaçınılmaz yaşam dersleri ve sorumluluk gerektiren temel temalar.",
        },
        "en": {
            "name": "Part of Necessity (Fate)",
            "day": "ASC + Part of Fortune - Mercury (Day formula)",
            "night": "ASC + Mercury - Part of Fortune (Night formula)",
            "meaning": "Karmic ties, unavoidable life lessons, and core themes demanding responsibility.",
        },
        "fr": {
            "name": "Part de Nécessité (Destin)",
            "day": "ASC + Part de Fortune - Mercure (Formule diurne)",
            "night": "ASC + Mercure - Part de Fortune (Formule nocturne)",
            "meaning": "Liens karmiques, leçons de vie incontournables et thèmes exigeant responsabilité.",
        },
    },
    "part_of_nemesis": {
        "tr": {
            "name": "Nemesis Noktası (Gizli Sınavlar)",
            "day": "ASC + Şans Noktası - Satürn (Gündüz formülü)",
            "night": "ASC + Satürn - Şans Noktası (Gece formülü)",
            "meaning": "İçsel korkular, gizli engeller ve insanı olgunlaştıran derin sınav alanları.",
        },
        "en": {
            "name": "Part of Nemesis (Hidden Trials)",
            "day": "ASC + Part of Fortune - Saturn (Day formula)",
            "night": "ASC + Saturn - Part of Fortune (Night formula)",
            "meaning": "Inner fears, hidden tests, and deep trials that forge resilience and maturity.",
        },
        "fr": {
            "name": "Part de Némésis (Épreuves Cachées)",
            "day": "ASC + Part de Fortune - Saturne (Formule diurne)",
            "night": "ASC + Saturne - Part de Fortune (Formule nocturne)",
            "meaning": "Peurs intérieures, obstacles subtils et épreuves profondes favorisant la maturité.",
        },
    },
    "part_of_marriage": {
        "tr": {
            "name": "Evlilik ve Ortaklık Noktası",
            "day": "ASC + DSC - Venüs (Sabit formül, Gündüz)",
            "night": "ASC + DSC - Venüs (Sabit formül, Gece)",
            "meaning": "Evlilik, uzun vadeli ikili ilişkiler, uyum ve ortaklık kurma biçimi.",
        },
        "en": {
            "name": "Part of Marriage & Partnership",
            "day": "ASC + DSC - Venus (Fixed formula, Day)",
            "night": "ASC + DSC - Venus (Fixed formula, Night)",
            "meaning": "Marriage, committed one-on-one partnerships, harmony, and relational style.",
        },
        "fr": {
            "name": "Part de Mariage & Partenariat",
            "day": "ASC + DSC - Vénus (Formule fixe, Diurne)",
            "night": "ASC + DSC - Vénus (Formule fixe, Nocturne)",
            "meaning": "Mariage, relations durables à deux, harmonie et manière de s'associer.",
        },
    },
    "part_of_commerce": {
        "tr": {
            "name": "Ticaret ve İletişim Noktası",
            "day": "ASC + Merkür - Güneş (Gündüz formülü)",
            "night": "ASC + Güneş - Merkür (Gece formülü)",
            "meaning": "Zihinsel kıvraklık, ticaret, yazı, anlaşmalar ve iletişim becerilerinin parladığı alan.",
        },
        "en": {
            "name": "Part of Commerce & Communication",
            "day": "ASC + Mercury - Sun (Day formula)",
            "night": "ASC + Sun - Mercury (Night formula)",
            "meaning": "Mental agility, trade, writing, negotiations, and where communication skills shine.",
        },
        "fr": {
            "name": "Part de Commerce & Communication",
            "day": "ASC + Mercure - Soleil (Formule diurne)",
            "night": "ASC + Soleil - Mercure (Formule nocturne)",
            "meaning": "Vivacité d'esprit, commerce, écriture, accords et rayonnement de la communication.",
        },
    },
    "part_of_exaltation": {
        "tr": {
            "name": "Yücelim ve Asalet Noktası",
            "day": "ASC + 19° Koç - Güneş (Gündüz formülü)",
            "night": "ASC + 3° Boğa - Ay (Gece formülü)",
            "meaning": "Doğuştan gelen prestij, saygınlık, onur ve parlayabileceğiniz yaşam sahnesi.",
        },
        "en": {
            "name": "Part of Exaltation & Honor",
            "day": "ASC + 19° Aries - Sun (Day formula)",
            "night": "ASC + 3° Taurus - Moon (Night formula)",
            "meaning": "Innate prestige, dignity, public honor, and the stage where you naturally stand out.",
        },
        "fr": {
            "name": "Part d'Exaltation & Noblesse",
            "day": "ASC + 19° Bélier - Soleil (Formule diurne)",
            "night": "ASC + 3° Taureau - Lune (Formule nocturne)",
            "meaning": "Prestige naturel, dignité, honneur et domaine où vous pouvez briller pleinement.",
        },
    },
    "part_of_love": {
        "tr": {
            "name": "Sevgi ve Uyum Noktası",
            "day": "ASC + Venüs - Güneş (Gündüz formülü)",
            "night": "ASC + Güneş - Venüs (Gece formülü)",
            "meaning": "Sevgi alışverişi, estetik zevkler, keyif ve kalpten kurulan bağların odağı.",
        },
        "en": {
            "name": "Part of Love & Harmony",
            "day": "ASC + Venus - Sun (Day formula)",
            "night": "ASC + Sun - Venus (Night formula)",
            "meaning": "Exchange of affection, aesthetic pleasure, joy, and heartfelt emotional bonds.",
        },
        "fr": {
            "name": "Part d'Amour & Harmonie",
            "day": "ASC + Vénus - Soleil (Formule diurne)",
            "night": "ASC + Soleil - Vénus (Formule nocturne)",
            "meaning": "Échange d'affection, sens esthétique, plaisir et liens sincères du cœur.",
        },
    },
}


def calculate_arabic_parts(
    asc_lon: float,
    dsc_lon: float,
    planet_longitudes: Dict[str, float],
    cusps: Sequence[float],
    is_day_chart: bool,
    lang: LanguageCode = "tr",
) -> List[ArabicPartItem]:
    """Compute localized classical Arabic Parts respecting diurnal/nocturnal sect reversal."""
    norm_lang = normalize_lang(lang)
    sun = planet_longitudes["Sun"]
    moon = planet_longitudes["Moon"]
    mercury = planet_longitudes["Mercury"]
    venus = planet_longitudes["Venus"]
    mars = planet_longitudes["Mars"]
    jupiter = planet_longitudes["Jupiter"]
    saturn = planet_longitudes["Saturn"]

    fortune_lon = calculate_part_of_fortune_longitude(asc_lon, sun, moon, is_day_chart)
    spirit_lon = normalize_lon(
        asc_lon + sun - moon if is_day_chart else asc_lon + moon - sun
    )

    lon_map = {
        "part_of_fortune": fortune_lon,
        "part_of_spirit": spirit_lon,
        "part_of_eros": asc_lon + venus - spirit_lon if is_day_chart else asc_lon + spirit_lon - venus,
        "part_of_victory": asc_lon + jupiter - spirit_lon if is_day_chart else asc_lon + spirit_lon - jupiter,
        "part_of_courage": asc_lon + fortune_lon - mars if is_day_chart else asc_lon + mars - fortune_lon,
        "part_of_necessity": asc_lon + fortune_lon - mercury if is_day_chart else asc_lon + mercury - fortune_lon,
        "part_of_nemesis": asc_lon + fortune_lon - saturn if is_day_chart else asc_lon + saturn - fortune_lon,
        "part_of_marriage": asc_lon + dsc_lon - venus,
        "part_of_commerce": asc_lon + mercury - sun if is_day_chart else asc_lon + sun - mercury,
        "part_of_exaltation": asc_lon + 19.0 - sun if is_day_chart else asc_lon + 33.0 - moon,
        "part_of_love": asc_lon + venus - sun if is_day_chart else asc_lon + sun - venus,
    }

    sect_key = "day" if is_day_chart else "night"
    results: List[ArabicPartItem] = []
    for pid, lon in lon_map.items():
        texts = _PART_TEXTS[pid][norm_lang]
        results.append(
            _build_part(
                part_id=pid,
                name_tr=texts["name"],
                formula_tr=texts[sect_key],
                meaning_tr=texts["meaning"],
                longitude=lon,
                cusps=cusps,
                lang=norm_lang,
            )
        )
    return results
