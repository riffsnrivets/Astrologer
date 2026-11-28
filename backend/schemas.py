"""Shared Pydantic data contracts for Astrologer Lite (v1.1: Synastry + TR/EN/FR i18n).

IMPORTANT COORDINATE CONVENTION:
- `latitude`: North is POSITIVE (+), South is NEGATIVE (-).
- `longitude`: East is POSITIVE (+), West is NEGATIVE (-).
  (Matches Swiss Ephemeris `swe.houses_ex` and standard ISO/GeoJSON.
   NOTE: Astrolog's `atlas.as` and `.as` files use West=Positive, East=Negative,
   so `atlas.py` and `astro_file_io.py` MUST negate longitude when converting!)
- `utc_offset_hours`: East of UTC is POSITIVE (e.g. Turkey = +3.0, Senegal = 0.0, New York EST = -5.0).
- Localization note: Display fields ending in `_tr` (kept for backward compatibility) hold
  text localized into the requested `lang` ('tr' | 'en' | 'fr').
"""

from __future__ import annotations

from typing import Dict, List, Literal, Optional
from pydantic import BaseModel, Field

LanguageCode = Literal["tr", "en", "fr"]


class CityMatch(BaseModel):
    name: str
    country_code: str
    country_name: str
    display_name: str
    latitude: float = Field(..., description="North positive, South negative")
    longitude: float = Field(..., description="East positive, West negative")
    timezone: str = Field(..., description="IANA timezone identifier, e.g. Africa/Dakar")


class TimezoneResolutionRequest(BaseModel):
    date: str = Field(..., description="YYYY-MM-DD")
    time: str = Field(..., description="HH:MM (24-hour)")
    timezone: str = Field(..., description="IANA timezone identifier")
    lang: LanguageCode = "en"


class TimezoneResolutionResponse(BaseModel):
    timezone: str
    utc_offset_hours: float = Field(..., description="Total UTC offset in hours (East positive)")
    std_offset_hours: float = Field(..., description="Standard UTC offset without DST (East positive)")
    dst_offset_hours: float = Field(..., description="DST offset in hours (e.g. 1.0 or 0.0)")
    is_dst: bool
    formatted_offset: str
    summary_tr: str


class BirthDataInput(BaseModel):
    name: str = "Untitled Chart"
    date: str = Field(..., description="YYYY-MM-DD")
    time: str = Field(..., description="HH:MM (24-hour)")
    location_name: str = "Unknown Location"
    latitude: float = Field(..., description="North positive, South negative")
    longitude: float = Field(..., description="East positive, West negative")
    timezone: Optional[str] = Field(default=None, description="IANA timezone, e.g. Africa/Dakar")
    manual_utc_offset_hours: Optional[float] = Field(
        default=None,
        description="If set, overrides automatic IANA timezone offset (East positive, includes DST)",
    )
    manual_std_offset_hours: Optional[float] = Field(
        default=None,
        description="Optional standard zone offset (East positive) for .as export fidelity",
    )
    manual_dst_hours: Optional[float] = Field(
        default=None,
        description="Optional explicit DST hours (0.0 for ST, 1.0 for DT) for .as export fidelity",
    )
    house_system: str = Field(
        default="P",
        description="P=Placidus, W=Whole Sign, K=Koch, E=Equal, R=Regiomontanus, C=Campanus",
    )
    true_node: bool = Field(default=False, description="False=Mean Node (Astrolog default), True=True Node")
    lang: LanguageCode = "en"


class PlanetPosition(BaseModel):
    id: str
    name_tr: str
    symbol: str
    longitude: float = Field(..., description="0.0 to 360.0 ecliptic longitude")
    latitude: float = 0.0
    speed: float = 0.0
    is_retrograde: bool = False
    sign_index: int = Field(..., description="0=Aries .. 11=Pisces")
    sign_id: str
    sign_tr: str
    sign_symbol: str
    element: str
    modality: str
    degree_in_sign: float
    formatted_deg: str
    house: int = Field(..., description="1..12 house placement")
    secondary_house: Optional[int] = Field(
        default=None,
        description="For transits/progressions/synastry: placement inside own/progressed houses if applicable",
    )
    dignity_tr: Optional[str] = None


class HouseCusp(BaseModel):
    house: int
    longitude: float
    sign_index: int
    sign_id: str
    sign_tr: str
    sign_symbol: str
    degree_in_sign: float
    formatted_deg: str
    ruler_id: str
    ruler_tr: str


class AspectItem(BaseModel):
    point1_id: str
    point1_tr: str
    point1_symbol: str
    point2_id: str
    point2_tr: str
    point2_symbol: str
    aspect_type: str
    aspect_tr: str
    aspect_symbol: str
    exact_angle: float
    orb: float
    formatted_orb: str
    is_applying: bool = False
    nature: Literal["hard", "soft", "neutral"] = "neutral"


class ArabicPartItem(BaseModel):
    id: str
    name_tr: str
    formula_tr: str
    meaning_tr: str
    longitude: float
    sign_index: int
    sign_tr: str
    sign_symbol: str
    degree_in_sign: float
    formatted_deg: str
    house: int


class FixedStarMatch(BaseModel):
    star_name: str
    traditional_name_tr: str
    constellation: str = ""
    magnitude: float = 0.0
    star_longitude: float
    sign_tr: str
    sign_symbol: str
    formatted_star_deg: str
    planet_id: str
    planet_tr: str
    planet_symbol: str
    orb: float
    formatted_orb: str
    note_tr: str


class ElementModalitySummary(BaseModel):
    elements: Dict[str, int]
    modalities: Dict[str, int]
    dominant_element: str
    dominant_modality: str
    is_day_chart: bool
    sect_tr: str


class NatalChartResponse(BaseModel):
    input: BirthDataInput
    resolved_utc_offset: float
    resolved_std_offset: float
    resolved_dst_offset: float
    resolved_timezone_summary: str
    utc_datetime_iso: str
    julian_day_ut: float
    house_system_name_tr: str
    is_day_chart: bool
    ascendant: PlanetPosition
    midheaven: PlanetPosition
    planets: List[PlanetPosition]
    houses: List[HouseCusp]
    aspects: List[AspectItem]
    arabic_parts: List[ArabicPartItem]
    fixed_stars: List[FixedStarMatch]
    summary: ElementModalitySummary


class QuickPreviewResponse(BaseModel):
    ascendant: PlanetPosition
    sun: PlanetPosition
    moon: PlanetPosition
    midheaven: PlanetPosition
    is_day_chart: bool
    sect_tr: str
    resolved_utc_offset: float
    resolved_timezone_summary: str


class TransitSnapshotRequest(BaseModel):
    natal: BirthDataInput
    transit_date: str = Field(..., description="YYYY-MM-DD")
    transit_time: str = Field(default="12:00", description="HH:MM")
    transit_utc_offset_hours: float = Field(default=3.0, description="UTC offset for transit timestamp")
    orb_mode: Literal["tight_1deg", "standard", "custom"] = "tight_1deg"
    custom_orb: Optional[float] = None
    slow_planets_only: bool = False
    lang: LanguageCode = "en"


class TransitSnapshotResponse(BaseModel):
    transit_date: str
    transit_time: str
    transit_utc_iso: str
    orb_used: float
    orb_label_tr: str
    transit_planets: List[PlanetPosition]
    aspects_to_natal: List[AspectItem]


class TransitScanRequest(BaseModel):
    natal: BirthDataInput
    start_date: str = Field(..., description="YYYY-MM-DD")
    end_date: str = Field(..., description="YYYY-MM-DD")
    display_utc_offset_hours: float = Field(default=3.0, description="Timezone offset for displaying exact hit timestamps")
    slow_planets_only: bool = True
    major_aspects_only: bool = True
    lang: LanguageCode = "en"


class TransitScanHit(BaseModel):
    exact_datetime_local: str
    exact_datetime_utc: str
    exact_date_display: str
    transiting_id: str
    transiting_tr: str
    transiting_symbol: str
    aspect_type: str
    aspect_tr: str
    aspect_symbol: str
    nature: Literal["hard", "soft", "neutral"]
    natal_id: str
    natal_tr: str
    natal_symbol: str
    exact_longitude: float
    sign_tr: str
    sign_symbol: str
    formatted_deg: str
    is_retrograde: bool


class TransitScanResponse(BaseModel):
    start_date: str
    end_date: str
    total_hits: int
    hits: List[TransitScanHit]


class ProgressionRequest(BaseModel):
    natal: BirthDataInput
    target_date: str = Field(..., description="YYYY-MM-DD")
    lang: LanguageCode = "en"


class ProgressionResponse(BaseModel):
    target_date: str
    ephemeris_date_ut: str
    age_years: float
    progressed_ascendant: PlanetPosition
    progressed_midheaven: PlanetPosition
    progressed_planets: List[PlanetPosition]
    progressed_houses: List[HouseCusp]
    aspects_to_natal: List[AspectItem]
    progressed_internal_aspects: List[AspectItem]


class SynastryRequest(BaseModel):
    person1: BirthDataInput = Field(..., description="Primary person (Inner Wheel)")
    person2: BirthDataInput = Field(..., description="Partner / Second person (Outer Wheel)")
    orb_mode: Literal["standard", "tight"] = "standard"
    include_minor_aspects: bool = False
    lang: LanguageCode = "en"


class SynastryHighlight(BaseModel):
    category: Literal[
        "romance_attraction",
        "emotional_harmony",
        "soul_karmic",
        "communication_mind",
        "growth_challenge",
    ]
    title: str
    aspect: AspectItem
    description: str


class SynastrySummary(BaseModel):
    harmonious_count: int
    challenging_count: int
    conjunction_count: int
    tight_aspects_count: int
    compatibility_score: int = Field(..., ge=0, le=100)
    element_harmony_note: str


class SynastryResponse(BaseModel):
    chart1: NatalChartResponse
    chart2: NatalChartResponse
    orb_used: float
    orb_label_tr: str
    person2_in_person1_houses: List[PlanetPosition] = Field(
        ..., description="Person 2 planets+angles with house=Person 1 house and secondary_house=Person 2 house"
    )
    person1_in_person2_houses: List[PlanetPosition] = Field(
        ..., description="Person 1 planets+angles with house=Person 2 house and secondary_house=Person 1 house"
    )
    inter_aspects: List[AspectItem] = Field(
        ..., description="point1 = Person 2 (Outer Ring), point2 = Person 1 (Inner Ring), sorted by ascending orb"
    )
    highlights: List[SynastryHighlight]
    summary: SynastrySummary


class SavedProfile(BaseModel):
    id: str
    birth_data: BirthDataInput
    notes: str = ""
    created_at: str
    updated_at: str


class MarkdownExportRequest(BaseModel):
    natal: BirthDataInput
    focus_mode: Literal[
        "general",
        "transit_forecast",
        "career_purpose",
        "karmic_stars_parts",
        "psychological",
        "synastry",
    ] = "general"
    include_transits: bool = True
    transit_date: Optional[str] = None
    include_progressions: bool = True
    progression_date: Optional[str] = None
    include_synastry: bool = False
    partner: Optional[BirthDataInput] = None
    custom_question: Optional[str] = None
    lang: LanguageCode = "en"


class MarkdownExportResponse(BaseModel):
    filename: str
    markdown: str
    ai_prompt_only: str


# --- Phase 2: Chart/Archive Explorer & Embedded Gemini Desktop Bridge ---


class ExternalChartFileItem(BaseModel):
    name: str
    filename: str
    path: str
    location_name: str
    date: str
    time: str
    birth_data: BirthDataInput


class ExternalFolderScanRequest(BaseModel):
    folder_path: Optional[str] = Field(
        default=None,
        description="Directory path to scan for .as/.dat files; defaults to Desktop/Astro if omitted",
    )


class ExternalFolderScanResponse(BaseModel):
    folder_path: str
    exists: bool
    charts: List[ExternalChartFileItem]


class SavedReadingItem(BaseModel):
    id: str
    profile_name: str
    profile_slug: str
    title: str
    focus_mode: str = "general"
    lang: LanguageCode = "en"
    source_ai: str = "Gemini"
    created_at: str
    filename: str
    preview_snippet: str


class SavedReadingDetail(SavedReadingItem):
    content_markdown: str
    prompt_used: str = ""


class SaveReadingRequest(BaseModel):
    profile_name: str
    title: str
    content_markdown: str
    focus_mode: str = "general"
    lang: LanguageCode = "en"
    source_ai: str = "Gemini"
    prompt_used: str = ""


class DesktopStateResponse(BaseModel):
    desktop_mode: bool
    browser_visible: bool
    layout_mode: Literal["app_only", "split", "browser_full"] = "app_only"
    current_url: str = "https://gemini.google.com/app"
    last_saved_reading_id: Optional[str] = None
    last_capture_status: Optional[str] = None


class AskGeminiDesktopRequest(BaseModel):
    natal: BirthDataInput
    focus_mode: Literal[
        "general",
        "transit_forecast",
        "career_purpose",
        "karmic_stars_parts",
        "psychological",
        "synastry",
    ] = "general"
    include_transits: bool = True
    transit_date: Optional[str] = None
    include_progressions: bool = True
    progression_date: Optional[str] = None
    include_synastry: bool = False
    partner: Optional[BirthDataInput] = None
    custom_question: Optional[str] = None
    lang: LanguageCode = "en"
    auto_send: bool = True
    target_ai: Literal["gemini", "chatgpt", "claude"] = "gemini"


class AskGeminiDesktopResponse(BaseModel):
    dispatched_to_embedded_browser: bool
    target_url: str
    prompt_text: str
    markdown_full: str
    filename: str


class BrowserControlRequest(BaseModel):
    action: Literal[
        "show_split",
        "show_full",
        "hide",
        "toggle",
        "navigate",
        "back",
        "forward",
        "reload",
        "capture_last_response",
    ]
    url: Optional[str] = None
    profile_name: Optional[str] = None
    title: Optional[str] = None
    focus_mode: str = "general"
    lang: LanguageCode = "en"

