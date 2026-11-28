/**
 * Zodiac signs, planet glyphs, elemental color systems, aspect line styling,
 * and dual theme palettes ('dark' cosmic slate & 'light' crisp ivory print)
 * for `<ZodiacWheel />`.
 */

export type WheelThemeMode = 'dark' | 'light';
export type ZodiacElement = 'fire' | 'earth' | 'air' | 'water';

export interface ZodiacSignMeta {
  index: number;
  id: string;
  name_tr: string;
  symbol: string;
  element: ZodiacElement;
}

/**
 * 12 Zodiac signs in ecliptic order (0° Aries -> 360° Pisces).
 * Uses Unicode VS15 (\uFE0E) text presentation selector so OS/browsers
 * render crisp monochrome astrological glyphs rather than color emojis.
 */
export const ZODIAC_SIGNS: readonly ZodiacSignMeta[] = [
  { index: 0, id: 'aries', name_tr: 'Koç', symbol: '\u2648\uFE0E', element: 'fire' },
  { index: 1, id: 'taurus', name_tr: 'Boğa', symbol: '\u2649\uFE0E', element: 'earth' },
  { index: 2, id: 'gemini', name_tr: 'İkizler', symbol: '\u264A\uFE0E', element: 'air' },
  { index: 3, id: 'cancer', name_tr: 'Yengeç', symbol: '\u264B\uFE0E', element: 'water' },
  { index: 4, id: 'leo', name_tr: 'Aslan', symbol: '\u264C\uFE0E', element: 'fire' },
  { index: 5, id: 'virgo', name_tr: 'Başak', symbol: '\u264D\uFE0E', element: 'earth' },
  { index: 6, id: 'libra', name_tr: 'Terazi', symbol: '\u264E\uFE0E', element: 'air' },
  { index: 7, id: 'scorpio', name_tr: 'Akrep', symbol: '\u264F\uFE0E', element: 'water' },
  { index: 8, id: 'sagittarius', name_tr: 'Yay', symbol: '\u2650\uFE0E', element: 'fire' },
  { index: 9, id: 'capricorn', name_tr: 'Oğlak', symbol: '\u2651\uFE0E', element: 'earth' },
  { index: 10, id: 'aquarius', name_tr: 'Kova', symbol: '\u2652\uFE0E', element: 'air' },
  { index: 11, id: 'pisces', name_tr: 'Balık', symbol: '\u2653\uFE0E', element: 'water' },
] as const;

export interface ElementPalette {
  wedgeFill: string;
  wedgeHoverFill: string;
  glyphColor: string;
  accentStroke: string;
  labelTr: string;
}

export const ELEMENT_PALETTES: Record<WheelThemeMode, Record<ZodiacElement, ElementPalette>> = {
  dark: {
    fire: {
      wedgeFill: 'rgba(251, 146, 60, 0.13)',
      wedgeHoverFill: 'rgba(251, 146, 60, 0.24)',
      glyphColor: '#fb923c',
      accentStroke: '#f59e0b',
      labelTr: 'Ateş',
    },
    earth: {
      wedgeFill: 'rgba(52, 211, 153, 0.12)',
      wedgeHoverFill: 'rgba(52, 211, 153, 0.22)',
      glyphColor: '#34d399',
      accentStroke: '#10b981',
      labelTr: 'Toprak',
    },
    air: {
      wedgeFill: 'rgba(56, 189, 248, 0.13)',
      wedgeHoverFill: 'rgba(56, 189, 248, 0.23)',
      glyphColor: '#38bdf8',
      accentStroke: '#22d3ee',
      labelTr: 'Hava',
    },
    water: {
      wedgeFill: 'rgba(167, 139, 250, 0.14)',
      wedgeHoverFill: 'rgba(167, 139, 250, 0.25)',
      glyphColor: '#a78bfa',
      accentStroke: '#818cf8',
      labelTr: 'Su',
    },
  },
  light: {
    fire: {
      wedgeFill: 'rgba(234, 88, 12, 0.09)',
      wedgeHoverFill: 'rgba(234, 88, 12, 0.18)',
      glyphColor: '#c2410c',
      accentStroke: '#ea580c',
      labelTr: 'Ateş',
    },
    earth: {
      wedgeFill: 'rgba(5, 150, 105, 0.09)',
      wedgeHoverFill: 'rgba(5, 150, 105, 0.18)',
      glyphColor: '#047857',
      accentStroke: '#059669',
      labelTr: 'Toprak',
    },
    air: {
      wedgeFill: 'rgba(2, 132, 199, 0.09)',
      wedgeHoverFill: 'rgba(2, 132, 199, 0.18)',
      glyphColor: '#0369a1',
      accentStroke: '#0284c7',
      labelTr: 'Hava',
    },
    water: {
      wedgeFill: 'rgba(109, 40, 217, 0.09)',
      wedgeHoverFill: 'rgba(109, 40, 217, 0.18)',
      glyphColor: '#5b21b6',
      accentStroke: '#6d28d9',
      labelTr: 'Su',
    },
  },
};

export interface WheelThemePalette {
  canvasBg: string;
  innerCoreBg: string;
  houseRingBg: string;
  ringStroke: string;
  ringStrokeStrong: string;
  ringStrokeMuted: string;
  tickMajor: string;
  tickMedium: string;
  tickMinor: string;
  cuspLine: string;
  cuspNumber: string;
  axisAscStroke: string;
  axisMcStroke: string;
  axisBadgeBg: string;
  axisBadgeBorder: string;
  axisBadgeText: string;
  planetNodeBg: string;
  planetNodeStroke: string;
  planetGlyph: string;
  planetDegree: string;
  retrograde: string;
  spoke: string;
  outerRingBg: string;
  outerNodeBg: string;
  outerNodeStroke: string;
  outerGlyph: string;
  outerDegree: string;
  outerSpoke: string;
  selectedAccent: string;
  legendBg: string;
  legendBorder: string;
  legendText: string;
  legendSubtext: string;
}

export const WHEEL_THEMES: Record<WheelThemeMode, WheelThemePalette> = {
  dark: {
    canvasBg: '#090d1a',
    innerCoreBg: '#0c1224',
    houseRingBg: '#0e162c',
    ringStroke: 'rgba(148, 163, 184, 0.38)',
    ringStrokeStrong: 'rgba(226, 232, 240, 0.62)',
    ringStrokeMuted: 'rgba(148, 163, 184, 0.18)',
    tickMajor: 'rgba(226, 232, 240, 0.72)',
    tickMedium: 'rgba(148, 163, 184, 0.55)',
    tickMinor: 'rgba(148, 163, 184, 0.28)',
    cuspLine: 'rgba(148, 163, 184, 0.28)',
    cuspNumber: 'rgba(203, 213, 225, 0.78)',
    axisAscStroke: '#f59e0b',
    axisMcStroke: '#38bdf8',
    axisBadgeBg: '#111933',
    axisBadgeBorder: 'rgba(248, 250, 252, 0.26)',
    axisBadgeText: '#f8fafc',
    planetNodeBg: '#121b35',
    planetNodeStroke: 'rgba(226, 232, 240, 0.32)',
    planetGlyph: '#f8fafc',
    planetDegree: '#cbd5e1',
    retrograde: '#fb7185',
    spoke: 'rgba(148, 163, 184, 0.55)',
    outerRingBg: 'rgba(15, 23, 42, 0.45)',
    outerNodeBg: '#0b2229',
    outerNodeStroke: 'rgba(45, 212, 191, 0.72)',
    outerGlyph: '#5eead4',
    outerDegree: '#99f6e4',
    outerSpoke: 'rgba(45, 212, 191, 0.65)',
    selectedAccent: '#fbbf24',
    legendBg: 'rgba(15, 23, 42, 0.85)',
    legendBorder: 'rgba(148, 163, 184, 0.25)',
    legendText: '#e2e8f0',
    legendSubtext: '#94a3b8',
  },
  light: {
    canvasBg: '#fdfbf7',
    innerCoreBg: '#ffffff',
    houseRingBg: '#f6f2e9',
    ringStroke: 'rgba(51, 65, 85, 0.42)',
    ringStrokeStrong: 'rgba(15, 23, 42, 0.75)',
    ringStrokeMuted: 'rgba(100, 116, 139, 0.24)',
    tickMajor: 'rgba(15, 23, 42, 0.78)',
    tickMedium: 'rgba(51, 65, 85, 0.62)',
    tickMinor: 'rgba(100, 116, 139, 0.36)',
    cuspLine: 'rgba(71, 85, 105, 0.34)',
    cuspNumber: 'rgba(51, 65, 85, 0.85)',
    axisAscStroke: '#b45309',
    axisMcStroke: '#0369a1',
    axisBadgeBg: '#ffffff',
    axisBadgeBorder: 'rgba(30, 41, 59, 0.3)',
    axisBadgeText: '#0f172a',
    planetNodeBg: '#ffffff',
    planetNodeStroke: 'rgba(30, 41, 59, 0.28)',
    planetGlyph: '#0f172a',
    planetDegree: '#334155',
    retrograde: '#be123c',
    spoke: 'rgba(71, 85, 105, 0.62)',
    outerRingBg: 'rgba(241, 245, 249, 0.55)',
    outerNodeBg: '#f0fdfa',
    outerNodeStroke: 'rgba(13, 148, 136, 0.75)',
    outerGlyph: '#0f766e',
    outerDegree: '#115e59',
    outerSpoke: 'rgba(13, 148, 136, 0.68)',
    selectedAccent: '#d97706',
    legendBg: 'rgba(255, 255, 255, 0.92)',
    legendBorder: 'rgba(51, 65, 85, 0.22)',
    legendText: '#0f172a',
    legendSubtext: '#475569',
  },
};

const PLANET_GLYPH_MAP: Record<string, string> = {
  sun: '\u2609\uFE0E',
  moon: '\u263D\uFE0E',
  mercury: '\u263F\uFE0E',
  venus: '\u2640\uFE0E',
  mars: '\u2642\uFE0E',
  jupiter: '\u2643\uFE0E',
  saturn: '\u2644\uFE0E',
  uranus: '\u2645\uFE0E',
  neptune: '\u2646\uFE0E',
  pluto: '\u2647\uFE0E',
  north_node: '\u260A\uFE0E',
  true_node: '\u260A\uFE0E',
  mean_node: '\u260A\uFE0E',
  south_node: '\u260B\uFE0E',
  chiron: '\u26B7\uFE0E',
  lilith: '\u26B8\uFE0E',
  part_of_fortune: '\u2297\uFE0E',
  fortune: '\u2297\uFE0E',
  asc: 'AC',
  ascendant: 'AC',
  mc: 'MC',
  midheaven: 'MC',
};

/**
 * Returns a clean text-mode astrological glyph for a planet/point ID,
 * falling back to the backend-supplied symbol with VS15 text selector.
 */
export function getPlanetGlyph(planetId: string, fallbackSymbol?: string): string {
  const key = planetId.trim().toLowerCase();
  if (PLANET_GLYPH_MAP[key]) {
    return PLANET_GLYPH_MAP[key];
  }
  if (fallbackSymbol && fallbackSymbol.trim().length > 0) {
    const clean = fallbackSymbol.trim();
    // Append text-presentation selector for single non-ASCII symbol characters
    if (clean.length === 1 && clean.charCodeAt(0) > 127) {
      return `${clean}\uFE0E`;
    }
    return clean;
  }
  return planetId.slice(0, 2).toUpperCase();
}

export interface AspectVisualStyle {
  key: 'conjunction' | 'opposition' | 'square' | 'trine' | 'sextile' | 'minor';
  color: string;
  strokeWidth: number;
  opacity: number;
  dashArray?: string;
  isMinor: boolean;
  isTight: boolean;
  labelTr: string;
}

type CanonicalAspectKey = AspectVisualStyle['key'];

function resolveAspectKey(aspectType: string): CanonicalAspectKey {
  const normalized = aspectType.trim().toLowerCase().replace(/[\s_-]+/g, '');
  if (normalized === 'conjunction' || normalized === 'kavusum' || normalized === 'kavuşum') {
    return 'conjunction';
  }
  if (normalized === 'opposition' || normalized === 'karsit' || normalized === 'karşıt') {
    return 'opposition';
  }
  if (normalized === 'square' || normalized === 'kare') {
    return 'square';
  }
  if (normalized === 'trine' || normalized === 'ucgen' || normalized === 'üçgen') {
    return 'trine';
  }
  if (normalized === 'sextile' || normalized === 'altilik' || normalized === 'altılık') {
    return 'sextile';
  }
  return 'minor';
}

const ASPECT_COLORS: Record<WheelThemeMode, Record<CanonicalAspectKey, string>> = {
  dark: {
    conjunction: '#fbbf24', // gold / amber
    opposition: '#fb7185',  // crimson / rose
    square: '#f87171',      // coral-red
    trine: '#34d399',       // emerald / teal
    sextile: '#38bdf8',     // royal sky-blue
    minor: '#a78bfa',       // subtle slate/violet
  },
  light: {
    conjunction: '#d97706',
    opposition: '#e11d48',
    square: '#dc2626',
    trine: '#059669',
    sextile: '#0284c7',
    minor: '#7c3aed',
  },
};

const ASPECT_LABELS_TR: Record<CanonicalAspectKey, string> = {
  conjunction: 'Kavuşum',
  opposition: 'Karşıt',
  square: 'Kare',
  trine: 'Üçgen',
  sextile: 'Altılık',
  minor: 'Minör Açı',
};

/**
 * Computes color, stroke width, opacity, and dash pattern for an aspect line,
 * scaling intensity smoothly with orb tightness (tight < 1° glows stronger).
 */
export function getAspectStyle(
  aspectType: string,
  orb: number,
  theme: WheelThemeMode,
): AspectVisualStyle {
  const key = resolveAspectKey(aspectType);
  const isMinor = key === 'minor';
  const absOrb = Math.max(0, Math.abs(orb));
  const isTight = absOrb < 1.0;

  // Tightness factor in [0, 1] across a 0°..8° orb range
  const tightness = Math.max(0, Math.min(1, 1 - absOrb / 8));

  const baseWidth = isMinor ? 1.0 : 1.2;
  const strokeWidth = isTight
    ? baseWidth + 1.15
    : baseWidth + tightness * 0.85;

  const opacity = isMinor
    ? 0.35 + tightness * 0.35
    : isTight
      ? 0.94
      : 0.44 + tightness * 0.42;

  const dashArray = isMinor
    ? '2.5 3.5'
    : key === 'square'
      ? undefined
      : undefined;

  return {
    key,
    color: ASPECT_COLORS[theme][key],
    strokeWidth: Number(strokeWidth.toFixed(2)),
    opacity: Number(opacity.toFixed(2)),
    dashArray,
    isMinor,
    isTight,
    labelTr: ASPECT_LABELS_TR[key],
  };
}
