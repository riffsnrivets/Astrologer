/**
 * Shared TypeScript contracts for Astrologer Lite Frontend (v1.1: Synastry + TR/EN/FR i18n).
 * Mirrors `backend/schemas.py` 1-to-1 AND defines `ZodiacWheelProps`.
 */

export type LanguageCode = 'tr' | 'en' | 'fr';

export interface CityMatch {
  name: string;
  country_code: string;
  country_name: string;
  display_name: string;
  latitude: number;   // North +, South -
  longitude: number;  // East +, West -
  timezone: string;   // IANA timezone, e.g. "Africa/Dakar"
}

export interface TimezoneResolutionRequest {
  date: string;
  time: string;
  timezone: string;
  lang?: LanguageCode;
}

export interface TimezoneResolutionResponse {
  timezone: string;
  utc_offset_hours: number;
  std_offset_hours: number;
  dst_offset_hours: number;
  is_dst: boolean;
  formatted_offset: string;
  summary_tr: string;
}

export interface BirthDataInput {
  name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  location_name: string;
  latitude: number;
  longitude: number;
  timezone?: string | null;
  manual_utc_offset_hours?: number | null;
  manual_std_offset_hours?: number | null;
  manual_dst_hours?: number | null;
  house_system: string; // 'P' | 'W' | 'K' | 'E' | 'R' | 'C'
  true_node: boolean;
  lang?: LanguageCode;
}

export interface PlanetPosition {
  id: string;
  name_tr: string;
  symbol: string;
  longitude: number;
  latitude: number;
  speed: number;
  is_retrograde: boolean;
  sign_index: number;
  sign_id: string;
  sign_tr: string;
  sign_symbol: string;
  element: string;
  modality: string;
  degree_in_sign: number;
  formatted_deg: string;
  house: number;
  secondary_house?: number | null;
  dignity_tr?: string | null;
}

export interface HouseCusp {
  house: number;
  longitude: number;
  sign_index: number;
  sign_id: string;
  sign_tr: string;
  sign_symbol: string;
  degree_in_sign: number;
  formatted_deg: string;
  ruler_id: string;
  ruler_tr: string;
}

export interface AspectItem {
  point1_id: string;
  point1_tr: string;
  point1_symbol: string;
  point2_id: string;
  point2_tr: string;
  point2_symbol: string;
  aspect_type: string;
  aspect_tr: string;
  aspect_symbol: string;
  exact_angle: number;
  orb: number;
  formatted_orb: string;
  is_applying: boolean;
  nature: 'hard' | 'soft' | 'neutral';
}

export interface ArabicPartItem {
  id: string;
  name_tr: string;
  formula_tr: str_alias;
  meaning_tr: string;
  longitude: number;
  sign_index: number;
  sign_tr: string;
  sign_symbol: string;
  degree_in_sign: number;
  formatted_deg: string;
  house: number;
}
type str_alias = string;

export interface FixedStarMatch {
  star_name: string;
  traditional_name_tr: string;
  constellation: string;
  magnitude: number;
  star_longitude: number;
  sign_tr: string;
  sign_symbol: string;
  formatted_star_deg: string;
  planet_id: string;
  planet_tr: string;
  planet_symbol: string;
  orb: number;
  formatted_orb: string;
  note_tr: string;
}

export interface ElementModalitySummary {
  elements: Record<string, number>;
  modalities: Record<string, number>;
  dominant_element: string;
  dominant_modality: string;
  is_day_chart: boolean;
  sect_tr: string;
}

export interface NatalChartResponse {
  input: BirthDataInput;
  resolved_utc_offset: number;
  resolved_std_offset: number;
  resolved_dst_offset: number;
  resolved_timezone_summary: string;
  utc_datetime_iso: string;
  julian_day_ut: number;
  house_system_name_tr: string;
  is_day_chart: boolean;
  ascendant: PlanetPosition;
  midheaven: PlanetPosition;
  planets: PlanetPosition[];
  houses: HouseCusp[];
  aspects: AspectItem[];
  arabic_parts: ArabicPartItem[];
  fixed_stars: FixedStarMatch[];
  summary: ElementModalitySummary;
}

export interface QuickPreviewResponse {
  ascendant: PlanetPosition;
  sun: PlanetPosition;
  moon: PlanetPosition;
  midheaven: PlanetPosition;
  is_day_chart: boolean;
  sect_tr: string;
  resolved_utc_offset: number;
  resolved_timezone_summary: string;
}

export interface TransitSnapshotRequest {
  natal: BirthDataInput;
  transit_date: string;
  transit_time: string;
  transit_utc_offset_hours: number;
  orb_mode: 'tight_1deg' | 'standard' | 'custom';
  custom_orb?: number | null;
  slow_planets_only: boolean;
  lang?: LanguageCode;
}

export interface TransitSnapshotResponse {
  transit_date: string;
  transit_time: string;
  transit_utc_iso: string;
  orb_used: number;
  orb_label_tr: str_alias;
  transit_planets: PlanetPosition[];
  aspects_to_natal: AspectItem[];
}

export interface TransitScanRequest {
  natal: BirthDataInput;
  start_date: string;
  end_date: string;
  display_utc_offset_hours: number;
  slow_planets_only: boolean;
  major_aspects_only: boolean;
  lang?: LanguageCode;
}

export interface TransitScanHit {
  exact_datetime_local: string;
  exact_datetime_utc: string;
  exact_date_display: string;
  transiting_id: string;
  transiting_tr: string;
  transiting_symbol: string;
  aspect_type: string;
  aspect_tr: string;
  aspect_symbol: string;
  nature: 'hard' | 'soft' | 'neutral';
  natal_id: string;
  natal_tr: string;
  natal_symbol: string;
  exact_longitude: number;
  sign_tr: string;
  sign_symbol: string;
  formatted_deg: string;
  is_retrograde: boolean;
}

export interface TransitScanResponse {
  start_date: string;
  end_date: string;
  total_hits: number;
  hits: TransitScanHit[];
}

export interface ProgressionRequest {
  natal: BirthDataInput;
  target_date: string;
  lang?: LanguageCode;
}

export interface ProgressionResponse {
  target_date: string;
  ephemeris_date_ut: string;
  age_years: number;
  progressed_ascendant: PlanetPosition;
  progressed_midheaven: PlanetPosition;
  progressed_planets: PlanetPosition[];
  progressed_houses: HouseCusp[];
  aspects_to_natal: AspectItem[];
  progressed_internal_aspects: AspectItem[];
}

export type SynastryCategory =
  | 'romance_attraction'
  | 'emotional_harmony'
  | 'soul_karmic'
  | 'communication_mind'
  | 'growth_challenge';

export interface SynastryRequest {
  person1: BirthDataInput;
  person2: BirthDataInput;
  orb_mode: 'standard' | 'tight';
  include_minor_aspects: boolean;
  lang?: LanguageCode;
}

export interface SynastryHighlight {
  category: SynastryCategory;
  title: string;
  aspect: AspectItem;
  description: string;
}

export interface SynastrySummary {
  harmonious_count: number;
  challenging_count: number;
  conjunction_count: number;
  tight_aspects_count: number;
  compatibility_score: number;
  element_harmony_note: string;
}

export interface SynastryResponse {
  chart1: NatalChartResponse;
  chart2: NatalChartResponse;
  orb_used: number;
  orb_label_tr: string;
  person2_in_person1_houses: PlanetPosition[];
  person1_in_person2_houses: PlanetPosition[];
  inter_aspects: AspectItem[];
  highlights: SynastryHighlight[];
  summary: SynastrySummary;
}

export interface SavedProfile {
  id: string;
  birth_data: BirthDataInput;
  notes: string;
  created_at: string;
  updated_at: string;
}

export type FocusMode =
  | 'general'
  | 'transit_forecast'
  | 'career_purpose'
  | 'karmic_stars_parts'
  | 'psychological'
  | 'synastry';

export interface MarkdownExportRequest {
  natal: BirthDataInput;
  focus_mode: FocusMode;
  include_transits: boolean;
  transit_date?: string | null;
  include_progressions: boolean;
  progression_date?: string | null;
  include_synastry?: boolean;
  partner?: BirthDataInput | null;
  custom_question?: string | null;
  lang?: LanguageCode;
}

export interface MarkdownExportResponse {
  filename: string;
  markdown: string;
  ai_prompt_only: string;
}

// --- Phase 2: Chart/Archive Explorer & Embedded Gemini Desktop Bridge ---

export interface ExternalChartFileItem {
  name: string;
  filename: string;
  path: string;
  location_name: string;
  date: string;
  time: string;
  birth_data: BirthDataInput;
}

export interface ExternalFolderScanRequest {
  folder_path?: string | null;
}

export interface ExternalFolderScanResponse {
  folder_path: string;
  exists: boolean;
  charts: ExternalChartFileItem[];
}

export interface SavedReadingItem {
  id: string;
  profile_name: string;
  profile_slug: string;
  title: string;
  focus_mode: string;
  lang: LanguageCode;
  source_ai: string;
  created_at: string;
  filename: string;
  preview_snippet: string;
}

export interface SavedReadingDetail extends SavedReadingItem {
  content_markdown: string;
  prompt_used: string;
}

export interface SaveReadingRequest {
  profile_name: string;
  title: string;
  content_markdown: string;
  focus_mode?: string;
  lang?: LanguageCode;
  source_ai?: string;
  prompt_used?: string;
}

export type DesktopLayoutMode = 'app_only' | 'split' | 'browser_full';
export type TargetAiProvider = 'gemini' | 'chatgpt' | 'claude';

export interface DesktopStateResponse {
  desktop_mode: boolean;
  browser_visible: boolean;
  layout_mode: DesktopLayoutMode;
  current_url: string;
  last_saved_reading_id?: string | null;
  last_capture_status?: string | null;
}

export interface AskGeminiDesktopRequest {
  natal: BirthDataInput;
  focus_mode: FocusMode;
  include_transits: boolean;
  transit_date?: string | null;
  include_progressions: boolean;
  progression_date?: string | null;
  include_synastry?: boolean;
  partner?: BirthDataInput | null;
  custom_question?: string | null;
  lang?: LanguageCode;
  auto_send: boolean;
  target_ai: TargetAiProvider;
}

export interface AskGeminiDesktopResponse {
  dispatched_to_embedded_browser: boolean;
  target_url: string;
  prompt_text: string;
  markdown_full: string;
  filename: string;
}

export type BrowserControlAction =
  | 'show_split'
  | 'show_full'
  | 'hide'
  | 'toggle'
  | 'navigate'
  | 'back'
  | 'forward'
  | 'reload'
  | 'capture_last_response';

export interface BrowserControlRequest {
  action: BrowserControlAction;
  url?: string | null;
  profile_name?: string | null;
  title?: string | null;
  focus_mode?: string;
  lang?: LanguageCode;
}

/**
 * Strict Props Contract for `<ZodiacWheel />` in `src/components/wheel/ZodiacWheel.tsx`
 */
export interface ZodiacWheelProps {
  natal: NatalChartResponse;
  outerPlanets?: PlanetPosition[];
  innerLabel?: string;
  outerLabel?: string; // e.g. "Transit", "Progressed", or Partner name
  activeAspects?: AspectItem[];
  theme?: 'dark' | 'light';
  lang?: LanguageCode;
  selectedPlanetId?: string | null;
  onSelectPlanet?: (planetId: string | null) => void;
  showMinorAspects?: boolean;
}
