import React, { useMemo, useRef, useState } from 'react';
import type {
  AspectItem,
  HouseCusp,
  LanguageCode,
  PlanetPosition,
  ZodiacWheelProps,
} from '../../types/astrology';
import {
  ELEMENT_PALETTES,
  WHEEL_THEMES,
  ZODIAC_SIGNS,
  getAspectStyle,
  getPlanetGlyph,
  type AspectVisualStyle,
  type WheelThemeMode,
} from './astroGlyphs';
import {
  angularSeparation,
  describeArcWedge,
  houseMidpointLon,
  lonToSvgAngleDeg,
  normalizeDeg,
  polarToCartesian,
  resolvePlanetDisplayAngles,
} from './wheelMath';

export interface ZodiacWheelExtendedProps extends ZodiacWheelProps {
  svgRef?: React.RefObject<SVGSVGElement | null>;
  svgId?: string;
  className?: string;
}

const VIEWBOX_SIZE = 760;
const CX = VIEWBOX_SIZE / 2;
const CY = VIEWBOX_SIZE / 2;

interface HoveredPlanetState {
  ring: 'natal' | 'outer';
  planet: PlanetPosition;
}

interface HoveredAspectState {
  aspect: AspectItem;
  style: AspectVisualStyle;
  point1Name: string;
  point2Name: string;
}

interface ResolvedAspectLine {
  key: string;
  aspect: AspectItem;
  style: AspectVisualStyle;
  lon1: number;
  lon2: number;
  ring1: 'natal' | 'outer';
  ring2: 'natal' | 'outer';
  point1Name: string;
  point2Name: string;
}

function buildPointLookup(
  planets: readonly PlanetPosition[],
  ascendant?: PlanetPosition,
  midheaven?: PlanetPosition,
): Map<string, PlanetPosition> {
  const map = new Map<string, PlanetPosition>();
  for (const p of planets) {
    map.set(p.id, p);
  }
  if (ascendant) {
    map.set(ascendant.id, ascendant);
    map.set('asc', ascendant);
    map.set('ascendant', ascendant);
  }
  if (midheaven) {
    map.set(midheaven.id, midheaven);
    map.set('mc', midheaven);
    map.set('midheaven', midheaven);
  }
  return map;
}

function isNearAngle(lonA: number, lonB: number, thresholdDeg = 0.25): boolean {
  return angularSeparation(lonA, lonB) < thresholdDeg;
}

function formatCompactDegree(planet: PlanetPosition): string {
  const deg = Math.floor(normalizeDeg(planet.degree_in_sign) % 30);
  return `${deg}°`;
}

interface WheelCopy {
  innerPrefix: string;
  outerPrefix: string;
  houseLabel: (houseNum: number) => string;
  aspectsHeading: string;
  applying: string;
  separating: string;
  retroBadge: string;
  chartAriaLabel: (name?: string) => string;
  signsAria: string;
  ticksAria: string;
  housesAria: string;
  axesAria: string;
  aspectsAria: string;
  natalPlanetsAria: string;
  outerPlanetsAria: (label: string) => string;
}

const WHEEL_I18N: Record<LanguageCode, WheelCopy> = {
  tr: {
    innerPrefix: 'İç:',
    outerPrefix: 'Dış:',
    houseLabel: (h) => `${h}. Ev`,
    aspectsHeading: 'Açılar',
    applying: 'Yaklaşan',
    separating: 'Uzaklaşan',
    retroBadge: '℞ Retro',
    chartAriaLabel: (name) => `${name || 'Doğum'} Astroloji Haritası`,
    signsAria: 'Burç Halkası',
    ticksAria: 'Derece Çizgileri',
    housesAria: 'Ev Çizgileri',
    axesAria: 'Ana Akslar',
    aspectsAria: 'Açı Çizgileri',
    natalPlanetsAria: 'Natal Gezegenler',
    outerPlanetsAria: (label) => `${label} Gezegenleri`,
  },
  en: {
    innerPrefix: 'Inner:',
    outerPrefix: 'Outer:',
    houseLabel: (h) => `House ${h}`,
    aspectsHeading: 'Aspects',
    applying: 'Applying',
    separating: 'Separating',
    retroBadge: '℞ Retro',
    chartAriaLabel: (name) => `${name || 'Natal'} Astrology Chart`,
    signsAria: 'Zodiac Ring',
    ticksAria: 'Degree Ticks',
    housesAria: 'House Cusps',
    axesAria: 'Chart Axes',
    aspectsAria: 'Aspect Lines',
    natalPlanetsAria: 'Natal Planets',
    outerPlanetsAria: (label) => `${label} Planets`,
  },
  fr: {
    innerPrefix: 'Intérieur :',
    outerPrefix: 'Extérieur :',
    houseLabel: (h) => `Maison ${h}`,
    aspectsHeading: 'Aspects',
    applying: 'Appliquant',
    separating: 'Séparant',
    retroBadge: '℞ Rétro',
    chartAriaLabel: (name) => `Thème Astrologique — ${name || 'Natal'}`,
    signsAria: 'Cercle du Zodiaque',
    ticksAria: 'Graduations en Degrés',
    housesAria: 'Cuspides des Maisons',
    axesAria: 'Axes du Thème',
    aspectsAria: 'Lignes d’Aspects',
    natalPlanetsAria: 'Planètes Natales',
    outerPlanetsAria: (label) => `Planètes — ${label}`,
  },
};

export function ZodiacWheel({
  natal,
  outerPlanets,
  innerLabel,
  outerLabel = 'Transit',
  activeAspects,
  theme = 'dark',
  lang = 'en',
  selectedPlanetId = null,
  onSelectPlanet,
  showMinorAspects = false,
  svgRef,
  svgId = 'astrologer-zodiac-svg',
  className = '',
}: ZodiacWheelExtendedProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredPlanet, setHoveredPlanet] = useState<HoveredPlanetState | null>(null);
  const [hoveredAspect, setHoveredAspect] = useState<HoveredAspectState | null>(null);
  const [hoveredSignIdx, setHoveredSignIdx] = useState<number | null>(null);
  const [pointerPos, setPointerPos] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  }>({ x: 0, y: 0, width: 600, height: 600 });

  const mode: WheelThemeMode = theme === 'light' ? 'light' : 'dark';
  const copy = WHEEL_I18N[lang] ?? WHEEL_I18N.en;
  const resolvedInnerLabel = innerLabel?.trim() || 'Natal';
  const palette = WHEEL_THEMES[mode];
  const elementColors = ELEMENT_PALETTES[mode];

  const hasOuterPlanets = Boolean(outerPlanets && outerPlanets.length > 0);
  const ascLon = natal.ascendant.longitude;
  const mcLon = natal.midheaven.longitude;
  const dscLon = normalizeDeg(ascLon + 180);
  const icLon = normalizeDeg(mcLon + 180);

  // Adaptive ring radii for Single Wheel vs Bi-Wheel
  const radii = useMemo(() => {
    if (hasOuterPlanets) {
      return {
        axisBadge: 356,
        axisLineOuter: 344,
        outerDegLabel: 336,
        outerGlyph: 312,
        outerSpokeEnd: 296,
        outerExactDot: 284,
        outerTickEnd: 280,
        zodiacOuter: 274,
        zodiacInner: 236,
        signGlyph: 255,
        innerTickStart: 236,
        natalExactDot: 225,
        natalSpokeEnd: 214,
        natalGlyph: 199,
        natalDegLabel: 175,
        houseBoundary: 162,
        houseNum: 150,
        aspectRing: 138,
      };
    }
    return {
      axisBadge: 356,
      axisLineOuter: 344,
      outerDegLabel: 0,
      outerGlyph: 0,
      outerSpokeEnd: 0,
      outerExactDot: 0,
      outerTickEnd: 0,
      zodiacOuter: 334,
      zodiacInner: 288,
      signGlyph: 311,
      innerTickStart: 288,
      natalExactDot: 275,
      natalSpokeEnd: 258,
      natalGlyph: 241,
      natalDegLabel: 211,
      houseBoundary: 178,
      houseNum: 165,
      aspectRing: 152,
    };
  }, [hasOuterPlanets]);

  // 12 Zodiac wedges & glyphs
  const zodiacWedges = useMemo(() => {
    return ZODIAC_SIGNS.map((sign) => {
      const lonStart = sign.index * 30;
      const lonEnd = (sign.index + 1) * 30;
      const startSvgAngle = lonToSvgAngleDeg(lonStart, ascLon);
      const endSvgAngle = lonToSvgAngleDeg(lonEnd, ascLon);
      const midSvgAngle = lonToSvgAngleDeg(lonStart + 15, ascLon);
      const glyphPos = polarToCartesian(CX, CY, radii.signGlyph, midSvgAngle);
      const path = describeArcWedge(
        CX,
        CY,
        radii.zodiacInner,
        radii.zodiacOuter,
        startSvgAngle,
        endSvgAngle,
      );
      const dividerInner = polarToCartesian(CX, CY, radii.zodiacInner, startSvgAngle);
      const dividerOuter = polarToCartesian(CX, CY, radii.zodiacOuter, startSvgAngle);

      return {
        sign,
        path,
        glyphPos,
        dividerInner,
        dividerOuter,
      };
    });
  }, [ascLon, radii.zodiacInner, radii.zodiacOuter, radii.signGlyph]);

  // 360 degree ticks along the zodiac border (and outer border in Bi-Wheel)
  const degreeTicks = useMemo(() => {
    const ticks: Array<{
      deg: number;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      outerX1?: number;
      outerY1?: number;
      outerX2?: number;
      outerY2?: number;
      tier: 'major' | 'medium' | 'minor';
    }> = [];

    for (let deg = 0; deg < 360; deg++) {
      if (deg % 30 === 0) continue; // sign borders drawn separately
      const svgAngle = lonToSvgAngleDeg(deg, ascLon);
      const isTen = deg % 10 === 0;
      const isFive = deg % 5 === 0;
      const len = isTen ? 10 : isFive ? 6.5 : 3.5;
      const tier = isTen ? 'major' : isFive ? 'medium' : 'minor';

      const p1 = polarToCartesian(CX, CY, radii.innerTickStart, svgAngle);
      const p2 = polarToCartesian(CX, CY, radii.innerTickStart - len, svgAngle);

      if (hasOuterPlanets) {
        const outerLen = isTen ? 7 : isFive ? 4.5 : 2.5;
        const op1 = polarToCartesian(CX, CY, radii.zodiacOuter, svgAngle);
        const op2 = polarToCartesian(CX, CY, radii.zodiacOuter + outerLen, svgAngle);
        ticks.push({
          deg,
          x1: p1.x,
          y1: p1.y,
          x2: p2.x,
          y2: p2.y,
          outerX1: op1.x,
          outerY1: op1.y,
          outerX2: op2.x,
          outerY2: op2.y,
          tier,
        });
      } else {
        ticks.push({
          deg,
          x1: p1.x,
          y1: p1.y,
          x2: p2.x,
          y2: p2.y,
          tier,
        });
      }
    }
    return ticks;
  }, [ascLon, hasOuterPlanets, radii.innerTickStart, radii.zodiacOuter]);

  // Sorted houses & midpoints
  const housesGeometry = useMemo(() => {
    const sorted: HouseCusp[] = [...natal.houses].sort((a, b) => a.house - b.house);
    return sorted.map((cusp, idx) => {
      const next = sorted[(idx + 1) % sorted.length];
      const cuspSvgAngle = lonToSvgAngleDeg(cusp.longitude, ascLon);
      const pInner = polarToCartesian(CX, CY, radii.aspectRing, cuspSvgAngle);
      const pOuter = polarToCartesian(CX, CY, radii.zodiacInner, cuspSvgAngle);

      const midLon = houseMidpointLon(cusp.longitude, next.longitude);
      const midSvgAngle = lonToSvgAngleDeg(midLon, ascLon);
      const numPos = polarToCartesian(CX, CY, radii.houseNum, midSvgAngle);

      const coincidesWithAxis =
        isNearAngle(cusp.longitude, ascLon) ||
        isNearAngle(cusp.longitude, dscLon) ||
        isNearAngle(cusp.longitude, mcLon) ||
        isNearAngle(cusp.longitude, icLon);

      return {
        cusp,
        pInner,
        pOuter,
        numPos,
        coincidesWithAxis,
      };
    });
  }, [natal.houses, ascLon, dscLon, mcLon, icLon, radii.aspectRing, radii.zodiacInner, radii.houseNum]);

  // Collision-avoided planet positions for Natal & optional Outer ring
  const resolvedNatalPlanets = useMemo(
    () => resolvePlanetDisplayAngles(natal.planets, hasOuterPlanets ? 7.2 : 6.5),
    [natal.planets, hasOuterPlanets],
  );

  const resolvedOuterPlanets = useMemo(
    () =>
      outerPlanets && outerPlanets.length > 0
        ? resolvePlanetDisplayAngles(outerPlanets, 6.2)
        : [],
    [outerPlanets],
  );

  // Lookup maps for resolving aspect endpoints accurately (even when outer id === natal id)
  const natalPointMap = useMemo(
    () => buildPointLookup(natal.planets, natal.ascendant, natal.midheaven),
    [natal.planets, natal.ascendant, natal.midheaven],
  );
  const outerPointMap = useMemo(
    () => buildPointLookup(outerPlanets ?? []),
    [outerPlanets],
  );

  // Resolved aspect lines filtered by `showMinorAspects`
  const resolvedAspects = useMemo<ResolvedAspectLine[]>(() => {
    const sourceAspects = activeAspects ?? natal.aspects;
    const lines: ResolvedAspectLine[] = [];

    for (let idx = 0; idx < sourceAspects.length; idx++) {
      const aspect = sourceAspects[idx];
      const style = getAspectStyle(aspect.aspect_type, aspect.orb, mode);
      if (style.isMinor && !showMinorAspects) continue;

      const p1Natal = natalPointMap.get(aspect.point1_id);
      const p2Natal = natalPointMap.get(aspect.point2_id);
      const p1Outer = hasOuterPlanets ? outerPointMap.get(aspect.point1_id) : undefined;
      const p2Outer = hasOuterPlanets ? outerPointMap.get(aspect.point2_id) : undefined;

      let lon1: number | null = null;
      let lon2: number | null = null;
      let ring1: 'natal' | 'outer' = 'natal';
      let ring2: 'natal' | 'outer' = 'natal';

      if (hasOuterPlanets) {
        const cross12Err =
          p1Outer && p2Natal
            ? Math.abs(
                angularSeparation(p1Outer.longitude, p2Natal.longitude) - aspect.exact_angle,
              )
            : Number.POSITIVE_INFINITY;
        const cross21Err =
          p1Natal && p2Outer
            ? Math.abs(
                angularSeparation(p1Natal.longitude, p2Outer.longitude) - aspect.exact_angle,
              )
            : Number.POSITIVE_INFINITY;
        const natalErr =
          p1Natal && p2Natal
            ? Math.abs(
                angularSeparation(p1Natal.longitude, p2Natal.longitude) - aspect.exact_angle,
              )
            : Number.POSITIVE_INFINITY;

        if (
          p1Outer &&
          p2Natal &&
          cross12Err <= natalErr + 0.05 &&
          cross12Err <= cross21Err + 0.05 &&
          cross12Err <= aspect.orb + 1.5
        ) {
          lon1 = p1Outer.longitude;
          lon2 = p2Natal.longitude;
          ring1 = 'outer';
          ring2 = 'natal';
        } else if (
          p1Natal &&
          p2Outer &&
          cross21Err <= natalErr + 0.05 &&
          cross21Err <= aspect.orb + 1.5
        ) {
          lon1 = p1Natal.longitude;
          lon2 = p2Outer.longitude;
          ring1 = 'natal';
          ring2 = 'outer';
        } else if (p1Natal && p2Natal) {
          lon1 = p1Natal.longitude;
          lon2 = p2Natal.longitude;
        } else if (p1Outer && p2Outer) {
          lon1 = p1Outer.longitude;
          lon2 = p2Outer.longitude;
          ring1 = 'outer';
          ring2 = 'outer';
        }
      } else if (p1Natal && p2Natal) {
        lon1 = p1Natal.longitude;
        lon2 = p2Natal.longitude;
      }

      if (lon1 === null || lon2 === null) continue;

      const formatPointName = (baseName: string, ring: 'natal' | 'outer'): string => {
        if (!hasOuterPlanets) return baseName;
        if (ring === 'outer') return `${baseName} (${outerLabel})`;
        return innerLabel?.trim() ? `${baseName} (${innerLabel.trim()})` : baseName;
      };

      const point1Name = formatPointName(aspect.point1_tr, ring1);
      const point2Name = formatPointName(aspect.point2_tr, ring2);

      lines.push({
        key: `${aspect.point1_id}-${aspect.point2_id}-${aspect.aspect_type}-${idx}`,
        aspect,
        style,
        lon1,
        lon2,
        ring1,
        ring2,
        point1Name,
        point2Name,
      });
    }

    // Draw wider/softer aspects first so tight glowing aspects render on top
    return lines.sort((a, b) => b.aspect.orb - a.aspect.orb);
  }, [
    activeAspects,
    natal.aspects,
    mode,
    showMinorAspects,
    hasOuterPlanets,
    natalPointMap,
    outerPointMap,
    outerLabel,
    innerLabel,
  ]);

  const activeFilterPlanetId = hoveredPlanet?.planet.id ?? selectedPlanetId ?? null;
  const activeFilterRing = hoveredPlanet?.ring ?? null;

  const isAspectHighlighted = (line: ResolvedAspectLine): boolean => {
    if (!activeFilterPlanetId) return false;
    if (activeFilterRing === 'outer') {
      return (
        (line.ring1 === 'outer' && line.aspect.point1_id === activeFilterPlanetId) ||
        (line.ring2 === 'outer' && line.aspect.point2_id === activeFilterPlanetId)
      );
    }
    if (activeFilterRing === 'natal') {
      return (
        (line.ring1 === 'natal' && line.aspect.point1_id === activeFilterPlanetId) ||
        (line.ring2 === 'natal' && line.aspect.point2_id === activeFilterPlanetId)
      );
    }
    return (
      line.aspect.point1_id === activeFilterPlanetId ||
      line.aspect.point2_id === activeFilterPlanetId
    );
  };

  // Connected aspects for the hovered planet tooltip
  const hoveredPlanetAspects = useMemo(() => {
    if (!hoveredPlanet) return [];
    const targetId = hoveredPlanet.planet.id;
    const targetRing = hoveredPlanet.ring;
    return resolvedAspects
      .filter(
        (line) =>
          (line.ring1 === targetRing && line.aspect.point1_id === targetId) ||
          (line.ring2 === targetRing && line.aspect.point2_id === targetId),
      )
      .sort((a, b) => a.aspect.orb - b.aspect.orb)
      .slice(0, 5);
  }, [hoveredPlanet, resolvedAspects]);

  const updatePointerPos = (e: React.MouseEvent<SVGElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setPointerPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      width: rect.width || 600,
      height: rect.height || 600,
    });
  };

  // Axis endpoints & badge positions
  const axisData = useMemo(() => {
    const axes = [
      {
        id: 'ASC',
        lon: ascLon,
        degText: `${Math.floor(natal.ascendant.degree_in_sign)}°${natal.ascendant.sign_symbol}`,
        stroke: palette.axisAscStroke,
        primary: true,
      },
      {
        id: 'DSC',
        lon: dscLon,
        degText: '',
        stroke: palette.axisAscStroke,
        primary: false,
      },
      {
        id: 'MC',
        lon: mcLon,
        degText: `${Math.floor(natal.midheaven.degree_in_sign)}°${natal.midheaven.sign_symbol}`,
        stroke: palette.axisMcStroke,
        primary: true,
      },
      {
        id: 'IC',
        lon: icLon,
        degText: '',
        stroke: palette.axisMcStroke,
        primary: false,
      },
    ];

    return axes.map((axis) => {
      const svgAngle = lonToSvgAngleDeg(axis.lon, ascLon);
      const inner = polarToCartesian(CX, CY, radii.aspectRing, svgAngle);
      const outer = polarToCartesian(CX, CY, radii.axisLineOuter, svgAngle);
      const badge = polarToCartesian(CX, CY, radii.axisBadge, svgAngle);
      return { ...axis, inner, outer, badge };
    });
  }, [
    ascLon,
    dscLon,
    mcLon,
    icLon,
    natal.ascendant.degree_in_sign,
    natal.ascendant.sign_symbol,
    natal.midheaven.degree_in_sign,
    natal.midheaven.sign_symbol,
    palette.axisAscStroke,
    palette.axisMcStroke,
    radii.aspectRing,
    radii.axisLineOuter,
    radii.axisBadge,
  ]);

  // Clamp tooltip position safely inside container
  const tooltipStyle = useMemo<React.CSSProperties>(() => {
    const containerWidth = pointerPos.width;
    const containerHeight = pointerPos.height;
    const placeLeft = pointerPos.x > containerWidth * 0.62;
    const placeTop = pointerPos.y > containerHeight * 0.68;

    return {
      left: placeLeft ? Math.max(8, pointerPos.x - 244) : Math.min(containerWidth - 248, pointerPos.x + 14),
      top: placeTop ? Math.max(8, pointerPos.y - 160) : Math.min(containerHeight - 170, pointerPos.y + 14),
    };
  }, [pointerPos]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        position: 'relative',
        userSelect: 'none',
        width: '100%',
        maxWidth: 680,
        margin: '0 auto',
      }}
    >
      <svg
        ref={svgRef}
        id={svgId}
        data-theme={mode}
        viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
        style={{ width: '100%', height: 'auto', display: 'block' }}
        role="img"
        aria-label={copy.chartAriaLabel(natal.input.name)}
        onClick={() => onSelectPlanet?.(null)}
      >
        <defs>
          <radialGradient id={`${svgId}-core-grad`} cx="50%" cy="50%" r="50%">
            <stop
              offset="0%"
              stopColor={mode === 'dark' ? '#131d3a' : '#ffffff'}
            />
            <stop
              offset="100%"
              stopColor={palette.innerCoreBg}
            />
          </radialGradient>

          <filter id={`${svgId}-tight-glow`} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Full Canvas Background (ensures crisp PNG & SVG exports) */}
        <rect
          x={0}
          y={0}
          width={VIEWBOX_SIZE}
          height={VIEWBOX_SIZE}
          fill={palette.canvasBg}
          rx={16}
        />

        {/* Bi-Wheel Outer Backdrop Ring */}
        {hasOuterPlanets && (
          <circle
            cx={CX}
            cy={CY}
            r={radii.axisLineOuter}
            fill={palette.outerRingBg}
            stroke={palette.ringStrokeMuted}
            strokeWidth={1}
          />
        )}

        {/* House Ring Surface */}
        <circle
          cx={CX}
          cy={CY}
          r={radii.zodiacInner}
          fill={palette.houseRingBg}
        />

        {/* 12 Zodiac Sign Sectors */}
        <g aria-label={copy.signsAria}>
          {zodiacWedges.map(({ sign, path, glyphPos, dividerInner, dividerOuter }) => {
            const elPalette = elementColors[sign.element];
            const isSignHovered = hoveredSignIdx === sign.index;
            return (
              <g
                key={sign.id}
                onMouseEnter={() => setHoveredSignIdx(sign.index)}
                onMouseLeave={() => setHoveredSignIdx(null)}
              >
                <path
                  d={path}
                  fill={isSignHovered ? elPalette.wedgeHoverFill : elPalette.wedgeFill}
                  stroke={palette.ringStrokeMuted}
                  strokeWidth={0.75}
                />
                <line
                  x1={dividerInner.x}
                  y1={dividerInner.y}
                  x2={dividerOuter.x}
                  y2={dividerOuter.y}
                  stroke={palette.ringStrokeStrong}
                  strokeWidth={1.25}
                />
                <text
                  x={glyphPos.x}
                  y={glyphPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={elPalette.glyphColor}
                  fontSize={hasOuterPlanets ? 18 : 21}
                  fontWeight={600}
                  style={{
                    fontFamily:
                      '"Segoe UI Symbol", "Apple Symbols", "Noto Sans Symbols", sans-serif',
                    fontVariantEmoji: 'text',
                  }}
                >
                  {sign.symbol}
                </text>
              </g>
            );
          })}
        </g>

        {/* Zodiac Outer & Inner Structural Borders */}
        <circle
          cx={CX}
          cy={CY}
          r={radii.zodiacOuter}
          fill="none"
          stroke={palette.ringStrokeStrong}
          strokeWidth={1.6}
        />
        <circle
          cx={CX}
          cy={CY}
          r={radii.zodiacInner}
          fill="none"
          stroke={palette.ringStrokeStrong}
          strokeWidth={1.5}
        />

        {/* 1°, 5°, 10° Degree Tick Marks */}
        <g aria-label={copy.ticksAria} pointerEvents="none">
          {degreeTicks.map((t) => {
            const stroke =
              t.tier === 'major'
                ? palette.tickMajor
                : t.tier === 'medium'
                  ? palette.tickMedium
                  : palette.tickMinor;
            const strokeWidth = t.tier === 'major' ? 1.2 : t.tier === 'medium' ? 0.9 : 0.6;
            return (
              <g key={t.deg}>
                <line
                  x1={t.x1}
                  y1={t.y1}
                  x2={t.x2}
                  y2={t.y2}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                />
                {hasOuterPlanets &&
                  t.outerX1 !== undefined &&
                  t.outerY1 !== undefined &&
                  t.outerX2 !== undefined &&
                  t.outerY2 !== undefined && (
                    <line
                      x1={t.outerX1}
                      y1={t.outerY1}
                      x2={t.outerX2}
                      y2={t.outerY2}
                      stroke={stroke}
                      strokeWidth={strokeWidth}
                    />
                  )}
              </g>
            );
          })}
        </g>

        {/* House Boundary Ring */}
        <circle
          cx={CX}
          cy={CY}
          r={radii.houseBoundary}
          fill="none"
          stroke={palette.ringStrokeMuted}
          strokeWidth={0.9}
          strokeDasharray="3 3"
        />

        {/* 12 House Cusp Lines & House Numbers */}
        <g aria-label={copy.housesAria} pointerEvents="none">
          {housesGeometry.map(({ cusp, pInner, pOuter, numPos, coincidesWithAxis }) => (
            <g key={`house-${cusp.house}`}>
              {!coincidesWithAxis && (
                <line
                  x1={pInner.x}
                  y1={pInner.y}
                  x2={pOuter.x}
                  y2={pOuter.y}
                  stroke={palette.cuspLine}
                  strokeWidth={1}
                />
              )}
              <text
                x={numPos.x}
                y={numPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={palette.cuspNumber}
                fontSize={10.5}
                fontWeight={600}
                style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
              >
                {cusp.house}
              </text>
            </g>
          ))}
        </g>

        {/* Inner Aspect Core Background */}
        <circle
          cx={CX}
          cy={CY}
          r={radii.aspectRing}
          fill={`url(#${svgId}-core-grad)`}
          stroke={palette.ringStroke}
          strokeWidth={1.3}
        />

        {/* Highlighted ASC-DSC and MC-IC Axes */}
        <g aria-label={copy.axesAria} pointerEvents="none">
          {axisData.map((axis) => (
            <g key={axis.id}>
              <line
                x1={axis.inner.x}
                y1={axis.inner.y}
                x2={axis.outer.x}
                y2={axis.outer.y}
                stroke={axis.stroke}
                strokeWidth={axis.primary ? 2.1 : 1.5}
                strokeDasharray={axis.primary ? undefined : '4 3'}
                opacity={0.92}
              />
              {/* Axis Label Pill */}
              <g transform={`translate(${axis.badge.x}, ${axis.badge.y})`}>
                <rect
                  x={axis.degText ? -24 : -15}
                  y={-9}
                  width={axis.degText ? 48 : 30}
                  height={18}
                  rx={5}
                  fill={palette.axisBadgeBg}
                  stroke={axis.stroke}
                  strokeWidth={1.1}
                />
                <text
                  x={0}
                  y={0}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={axis.primary ? axis.stroke : palette.axisBadgeText}
                  fontSize={9}
                  fontWeight={700}
                  style={{
                    fontFamily:
                      'Inter, "Segoe UI Symbol", "Noto Sans Symbols", system-ui, sans-serif',
                    fontVariantEmoji: 'text',
                  }}
                >
                  {axis.degText ? `${axis.id} ${axis.degText}` : axis.id}
                </text>
              </g>
            </g>
          ))}
        </g>

        {/* Inner Aspect Lines */}
        <g aria-label={copy.aspectsAria}>
          {resolvedAspects.map((line) => {
            const a1 = lonToSvgAngleDeg(line.lon1, ascLon);
            const a2 = lonToSvgAngleDeg(line.lon2, ascLon);
            const p1 = polarToCartesian(CX, CY, radii.aspectRing - 2, a1);
            const p2 = polarToCartesian(CX, CY, radii.aspectRing - 2, a2);

            const hasFilter = activeFilterPlanetId !== null;
            const highlighted = isAspectHighlighted(line);
            const isHoveredLine =
              hoveredAspect?.aspect === line.aspect;

            const opacity = isHoveredLine
              ? 1
              : hasFilter
                ? highlighted
                  ? 0.98
                  : 0.12
                : line.style.opacity;

            const strokeWidth = isHoveredLine
              ? line.style.strokeWidth + 1.2
              : highlighted
                ? line.style.strokeWidth + 0.7
                : line.style.strokeWidth;

            const useGlow = line.style.isTight || highlighted || isHoveredLine;

            return (
              <g key={line.key}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={line.style.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={line.style.dashArray}
                  strokeLinecap="round"
                  opacity={opacity}
                  filter={useGlow ? `url(#${svgId}-tight-glow)` : undefined}
                  pointerEvents="none"
                />
                {/* Invisible wider hit-target for effortless hover */}
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="transparent"
                  strokeWidth={10}
                  className="cursor-pointer"
                  onMouseEnter={(e) => {
                    updatePointerPos(e);
                    setHoveredAspect({
                      aspect: line.aspect,
                      style: line.style,
                      point1Name: line.point1Name,
                      point2Name: line.point2Name,
                    });
                  }}
                  onMouseMove={updatePointerPos}
                  onMouseLeave={() => setHoveredAspect(null)}
                />
              </g>
            );
          })}

          {/* Exact degree contact dots on aspect ring */}
          {resolvedNatalPlanets.map((planet) => {
            const angle = lonToSvgAngleDeg(planet.longitude, ascLon);
            const dotPos = polarToCartesian(CX, CY, radii.aspectRing, angle);
            const isSelected = selectedPlanetId === planet.id;
            return (
              <circle
                key={`aspect-dot-${planet.id}`}
                cx={dotPos.x}
                cy={dotPos.y}
                r={isSelected ? 3.2 : 2}
                fill={isSelected ? palette.selectedAccent : palette.ringStrokeStrong}
                pointerEvents="none"
              />
            );
          })}
        </g>

        {/* Inner Ring: Natal Planets */}
        <g aria-label={copy.natalPlanetsAria}>
          {resolvedNatalPlanets.map((planet) => {
            const trueAngle = lonToSvgAngleDeg(planet.longitude, ascLon);
            const dispAngle = lonToSvgAngleDeg(planet.displayLongitude, ascLon);

            const tickDot = polarToCartesian(CX, CY, radii.natalExactDot, trueAngle);
            const spokeEnd = polarToCartesian(CX, CY, radii.natalSpokeEnd, dispAngle);
            const glyphPos = polarToCartesian(CX, CY, radii.natalGlyph, dispAngle);
            const degPos = polarToCartesian(CX, CY, radii.natalDegLabel, dispAngle);

            const isSelected = selectedPlanetId === planet.id;
            const isHovered =
              hoveredPlanet?.ring === 'natal' && hoveredPlanet.planet.id === planet.id;
            const active = isSelected || isHovered;
            const glyph = getPlanetGlyph(planet.id, planet.symbol);
            const signMeta = ZODIAC_SIGNS[planet.sign_index] ?? ZODIAC_SIGNS[0];
            const elColor = elementColors[signMeta.element].glyphColor;

            return (
              <g
                key={`natal-${planet.id}`}
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectPlanet?.(isSelected ? null : planet.id);
                }}
                onMouseEnter={(e) => {
                  updatePointerPos(e);
                  setHoveredPlanet({ ring: 'natal', planet });
                }}
                onMouseMove={updatePointerPos}
                onMouseLeave={() => setHoveredPlanet(null)}
              >
                {/* Exact degree dot + pointer spoke */}
                <circle
                  cx={tickDot.x}
                  cy={tickDot.y}
                  r={active ? 2.8 : 2}
                  fill={active ? palette.selectedAccent : elColor}
                />
                <line
                  x1={tickDot.x}
                  y1={tickDot.y}
                  x2={spokeEnd.x}
                  y2={spokeEnd.y}
                  stroke={active ? palette.selectedAccent : palette.spoke}
                  strokeWidth={active ? 1.4 : 0.9}
                />

                {/* Planet node badge */}
                <circle
                  cx={glyphPos.x}
                  cy={glyphPos.y}
                  r={hasOuterPlanets ? 11 : 12.5}
                  fill={palette.planetNodeBg}
                  stroke={active ? palette.selectedAccent : palette.planetNodeStroke}
                  strokeWidth={active ? 1.9 : 1.1}
                />
                <text
                  x={glyphPos.x}
                  y={glyphPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={active ? palette.selectedAccent : palette.planetGlyph}
                  fontSize={hasOuterPlanets ? 13 : 14.5}
                  fontWeight={600}
                  style={{
                    fontFamily:
                      '"Segoe UI Symbol", "Apple Symbols", "Noto Sans Symbols", sans-serif',
                    fontVariantEmoji: 'text',
                  }}
                >
                  {glyph}
                </text>

                {/* Compact Degree + Retrograde Indicator */}
                <text
                  x={degPos.x}
                  y={degPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={palette.planetDegree}
                  fontSize={hasOuterPlanets ? 8.5 : 9.5}
                  fontWeight={500}
                  style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
                >
                  {formatCompactDegree(planet)}
                  {planet.is_retrograde && (
                    <tspan fill={palette.retrograde} fontWeight={700}>
                      {' ℞'}
                    </tspan>
                  )}
                </text>
              </g>
            );
          })}
        </g>

        {/* Outer Ring (Bi-Wheel): Transit or Progressed Planets */}
        {hasOuterPlanets && (
          <g aria-label={copy.outerPlanetsAria(outerLabel)}>
            {resolvedOuterPlanets.map((planet) => {
              const trueAngle = lonToSvgAngleDeg(planet.longitude, ascLon);
              const dispAngle = lonToSvgAngleDeg(planet.displayLongitude, ascLon);

              const tickDot = polarToCartesian(CX, CY, radii.outerExactDot, trueAngle);
              const spokeEnd = polarToCartesian(CX, CY, radii.outerSpokeEnd, dispAngle);
              const glyphPos = polarToCartesian(CX, CY, radii.outerGlyph, dispAngle);
              const degPos = polarToCartesian(CX, CY, radii.outerDegLabel, dispAngle);

              const isSelected = selectedPlanetId === planet.id;
              const isHovered =
                hoveredPlanet?.ring === 'outer' && hoveredPlanet.planet.id === planet.id;
              const active = isSelected || isHovered;
              const glyph = getPlanetGlyph(planet.id, planet.symbol);

              return (
                <g
                  key={`outer-${planet.id}`}
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectPlanet?.(isSelected ? null : planet.id);
                  }}
                  onMouseEnter={(e) => {
                    updatePointerPos(e);
                    setHoveredPlanet({ ring: 'outer', planet });
                  }}
                  onMouseMove={updatePointerPos}
                  onMouseLeave={() => setHoveredPlanet(null)}
                >
                  <circle
                    cx={tickDot.x}
                    cy={tickDot.y}
                    r={active ? 2.8 : 2}
                    fill={active ? palette.selectedAccent : palette.outerGlyph}
                  />
                  <line
                    x1={tickDot.x}
                    y1={tickDot.y}
                    x2={spokeEnd.x}
                    y2={spokeEnd.y}
                    stroke={active ? palette.selectedAccent : palette.outerSpoke}
                    strokeWidth={active ? 1.4 : 0.9}
                  />

                  <circle
                    cx={glyphPos.x}
                    cy={glyphPos.y}
                    r={11.5}
                    fill={palette.outerNodeBg}
                    stroke={active ? palette.selectedAccent : palette.outerNodeStroke}
                    strokeWidth={active ? 2 : 1.25}
                  />
                  <text
                    x={glyphPos.x}
                    y={glyphPos.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={active ? palette.selectedAccent : palette.outerGlyph}
                    fontSize={13.5}
                    fontWeight={600}
                    style={{
                      fontFamily:
                        '"Segoe UI Symbol", "Apple Symbols", "Noto Sans Symbols", sans-serif',
                      fontVariantEmoji: 'text',
                    }}
                  >
                    {glyph}
                  </text>

                  <text
                    x={degPos.x}
                    y={degPos.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={palette.outerDegree}
                    fontSize={8.5}
                    fontWeight={500}
                    style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
                  >
                    {formatCompactDegree(planet)}
                    {planet.is_retrograde && (
                      <tspan fill={palette.retrograde} fontWeight={700}>
                        {' ℞'}
                      </tspan>
                    )}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* Corner Ring Legend for Bi-Wheel & Chart Header Badge */}
        {hasOuterPlanets && (
          <g transform="translate(14, 14)" pointerEvents="none">
            <rect
              x={0}
              y={0}
              width={Math.max(
                142,
                Math.min(
                  230,
                  34 +
                    Math.max(
                      `${copy.innerPrefix} ${resolvedInnerLabel}`.length,
                      `${copy.outerPrefix} ${outerLabel}`.length,
                    ) *
                      5.8,
                ),
              )}
              height={46}
              rx={8}
              fill={palette.legendBg}
              stroke={palette.legendBorder}
              strokeWidth={1}
            />
            <circle cx={14} cy={15} r={4.5} fill={palette.planetNodeBg} stroke={palette.planetNodeStroke} strokeWidth={1.3} />
            <text
              x={25}
              y={15}
              dominantBaseline="central"
              fill={palette.legendText}
              fontSize={10}
              fontWeight={600}
              style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
            >
              {copy.innerPrefix} {resolvedInnerLabel}
            </text>
            <circle cx={14} cy={32} r={4.5} fill={palette.outerNodeBg} stroke={palette.outerNodeStroke} strokeWidth={1.3} />
            <text
              x={25}
              y={32}
              dominantBaseline="central"
              fill={palette.outerGlyph}
              fontSize={10}
              fontWeight={600}
              style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
            >
              {copy.outerPrefix} {outerLabel}
            </text>
          </g>
        )}
      </svg>

      {/* Interactive Hover Tooltip: Planet */}
      {hoveredPlanet && (
        <div
          style={{
            ...tooltipStyle,
            position: 'absolute',
            zIndex: 30,
            width: 248,
            pointerEvents: 'none',
            borderRadius: 12,
            padding: '10px 12px',
            border: mode === 'dark' ? '1px solid rgba(51, 65, 85, 0.85)' : '1px solid #cbd5e1',
            background: mode === 'dark' ? 'rgba(9, 13, 26, 0.94)' : 'rgba(255, 255, 255, 0.96)',
            color: mode === 'dark' ? '#f1f5f9' : '#0f172a',
            boxShadow: '0 14px 32px rgba(0, 0, 0, 0.35)',
            backdropFilter: 'blur(8px)',
            fontSize: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 13 }}>
              <span style={{ fontSize: 16, lineHeight: 1 }}>
                {getPlanetGlyph(hoveredPlanet.planet.id, hoveredPlanet.planet.symbol)}
              </span>
              <span>{hoveredPlanet.planet.name_tr}</span>
              {hoveredPlanet.planet.is_retrograde && (
                <span
                  style={{
                    borderRadius: 4,
                    background: 'rgba(244, 63, 94, 0.2)',
                    padding: '1px 5px',
                    fontSize: 10,
                    fontWeight: 700,
                    color: '#fb7185',
                  }}
                >
                  {copy.retroBadge}
                </span>
              )}
            </div>
            {hasOuterPlanets && (
              <span
                style={{
                  borderRadius: 999,
                  padding: '2px 8px',
                  fontSize: 10,
                  fontWeight: 600,
                  background:
                    hoveredPlanet.ring === 'outer'
                      ? 'rgba(20, 184, 166, 0.2)'
                      : 'rgba(99, 102, 241, 0.2)',
                  color: hoveredPlanet.ring === 'outer' ? '#2dd4bf' : '#818cf8',
                }}
              >
                {hoveredPlanet.ring === 'outer' ? outerLabel : resolvedInnerLabel}
              </span>
            )}
          </div>

          <div
            style={{
              marginTop: 6,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '2px 6px',
              fontSize: 12,
              color: mode === 'dark' ? '#cbd5e1' : '#475569',
            }}
          >
            <span style={{ fontWeight: 600 }}>
              {hoveredPlanet.planet.sign_symbol} {hoveredPlanet.planet.sign_tr} {hoveredPlanet.planet.formatted_deg}
            </span>
            <span>•</span>
            <span>{copy.houseLabel(hoveredPlanet.planet.house)}</span>
            {hoveredPlanet.planet.dignity_tr && (
              <>
                <span>•</span>
                <span style={{ fontWeight: 600, color: '#fbbf24' }}>
                  {hoveredPlanet.planet.dignity_tr}
                </span>
              </>
            )}
          </div>

          {hoveredPlanetAspects.length > 0 && (
            <div
              style={{
                marginTop: 8,
                paddingTop: 6,
                borderTop: mode === 'dark' ? '1px solid #1e293b' : '1px solid #e2e8f0',
              }}
            >
              <div
                style={{
                  marginBottom: 4,
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: mode === 'dark' ? '#94a3b8' : '#64748b',
                }}
              >
                {copy.aspectsHeading}
              </div>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 3, fontSize: 11 }}>
                {hoveredPlanetAspects.map((item) => {
                  const isFirst =
                    item.ring1 === hoveredPlanet.ring &&
                    item.aspect.point1_id === hoveredPlanet.planet.id;
                  const otherName = isFirst ? item.point2Name : item.point1Name;
                  const otherSymbol = isFirst
                    ? item.aspect.point2_symbol
                    : item.aspect.point1_symbol;
                  return (
                    <li
                      key={item.key}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}
                    >
                      <span
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <span
                          style={{
                            display: 'inline-block',
                            width: 6,
                            height: 6,
                            flexShrink: 0,
                            borderRadius: '50%',
                            backgroundColor: item.style.color,
                          }}
                        />
                        <span>
                          {item.aspect.aspect_symbol} {item.aspect.aspect_tr} {otherSymbol}{' '}
                          {otherName}
                        </span>
                      </span>
                      <span
                        style={{
                          flexShrink: 0,
                          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                          fontSize: 10,
                          color: mode === 'dark' ? '#94a3b8' : '#64748b',
                        }}
                      >
                        {item.aspect.formatted_orb}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Interactive Hover Tooltip: Aspect Line */}
      {!hoveredPlanet && hoveredAspect && (
        <div
          style={{
            ...tooltipStyle,
            position: 'absolute',
            zIndex: 30,
            minWidth: 236,
            maxWidth: 320,
            pointerEvents: 'none',
            borderRadius: 12,
            padding: '8px 11px',
            border: mode === 'dark' ? '1px solid rgba(51, 65, 85, 0.85)' : '1px solid #cbd5e1',
            background: mode === 'dark' ? 'rgba(9, 13, 26, 0.94)' : 'rgba(255, 255, 255, 0.96)',
            color: mode === 'dark' ? '#f1f5f9' : '#0f172a',
            boxShadow: '0 14px 32px rgba(0, 0, 0, 0.35)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6, fontSize: 12, fontWeight: 600 }}>
            <span
              style={{
                display: 'inline-block',
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: hoveredAspect.style.color,
              }}
            />
            <span>
              {hoveredAspect.aspect.point1_symbol} {hoveredAspect.point1Name}
            </span>
            <span style={{ color: hoveredAspect.style.color }}>
              {hoveredAspect.aspect.aspect_symbol}
            </span>
            <span>
              {hoveredAspect.aspect.point2_symbol} {hoveredAspect.point2Name}
            </span>
          </div>
          <div
            style={{
              marginTop: 4,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              fontSize: 11,
              color: mode === 'dark' ? '#cbd5e1' : '#475569',
            }}
          >
            <span>{hoveredAspect.aspect.aspect_tr}</span>
            <span style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
              Orb {hoveredAspect.aspect.formatted_orb} •{' '}
              {hoveredAspect.aspect.is_applying ? copy.applying : copy.separating}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default ZodiacWheel;
