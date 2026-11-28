/**
 * Pure geometric, trigonometric, and angular collision-avoidance helpers
 * for the Astrologer Lite SVG Zodiac Wheel (`viewBox="0 0 760 760"`, center 380, 380).
 */

export interface Point2D {
  x: number;
  y: number;
}

export interface AngularItem {
  id: string;
  longitude: number;
}

export type ResolvedAngularItem<T extends AngularItem> = T & {
  displayLongitude: number;
};

/** Normalize any angle in degrees into [0, 360). */
export function normalizeDeg(deg: number): number {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

/**
 * Shortest signed angular difference from `fromDeg` to `toDeg`,
 * returned in the range (-180, 180].
 */
export function shortestAngleDiff(fromDeg: number, toDeg: number): number {
  const diff = ((toDeg - fromDeg + 540) % 360) - 180;
  return diff <= -180 ? diff + 360 : diff;
}

/** Absolute angular separation between two ecliptic longitudes in [0, 180]. */
export function angularSeparation(lonA: number, lonB: number): number {
  return Math.abs(shortestAngleDiff(lonA, lonB));
}

/**
 * Maps an ecliptic longitude (`0..360`) to an SVG screen angle in degrees
 * such that:
 * - `lon === ascLon` -> `180°` (9 o'clock LEFT)
 * - Zodiac degrees advance counter-clockwise
 * - Typical MC (`ascLon - 90°`) -> `270°` (12 o'clock TOP)
 * - DSC (`ascLon + 180°`) -> `0°` (3 o'clock RIGHT)
 * - Typical IC (`ascLon + 90°`) -> `90°` (6 o'clock BOTTOM)
 */
export function lonToSvgAngleDeg(lon: number, ascLon: number): number {
  return 180 - (lon - ascLon);
}

/** Convert polar coordinates (SVG angle in degrees) to 2D Cartesian SVG coordinates. */
export function polarToCartesian(
  cx: number,
  cy: number,
  r: number,
  angleDeg: number,
): Point2D {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

/** Format a number cleanly for SVG path `d` attributes. */
function fmt(n: number): string {
  return n.toFixed(3);
}

/**
 * Builds an annular sector (ring wedge) SVG path from `startAngleDeg` to `endAngleDeg`.
 *
 * `startAngleDeg` and `endAngleDeg` should be un-wrapped relative SVG angles
 * (for example, `lonToSvgAngleDeg(signStartLon, ascLon)` and
 * `lonToSvgAngleDeg(signEndLon, ascLon)` where `endAngleDeg = startAngleDeg - 30`).
 * Negative `delta` sweeps counter-clockwise in SVG screen coordinates (`sweepFlag = 0`).
 */
export function describeArcWedge(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startAngleDeg: number,
  endAngleDeg: number,
): string {
  const rawDelta = endAngleDeg - startAngleDeg;
  const clampedDelta =
    Math.abs(rawDelta) >= 360 ? (rawDelta < 0 ? -359.99 : 359.99) : rawDelta;
  const effectiveEnd = startAngleDeg + clampedDelta;

  const pOuterStart = polarToCartesian(cx, cy, rOuter, startAngleDeg);
  const pOuterEnd = polarToCartesian(cx, cy, rOuter, effectiveEnd);
  const pInnerEnd = polarToCartesian(cx, cy, rInner, effectiveEnd);
  const pInnerStart = polarToCartesian(cx, cy, rInner, startAngleDeg);

  const largeArcFlag = Math.abs(clampedDelta) > 180 ? 1 : 0;
  // In SVG screen space (+y down), decreasing angle moves counter-clockwise (sweep = 0).
  const sweepOuter = clampedDelta < 0 ? 0 : 1;
  const sweepInner = clampedDelta < 0 ? 1 : 0;

  return [
    `M ${fmt(pOuterStart.x)} ${fmt(pOuterStart.y)}`,
    `A ${fmt(rOuter)} ${fmt(rOuter)} 0 ${largeArcFlag} ${sweepOuter} ${fmt(pOuterEnd.x)} ${fmt(pOuterEnd.y)}`,
    `L ${fmt(pInnerEnd.x)} ${fmt(pInnerEnd.y)}`,
    `A ${fmt(rInner)} ${fmt(rInner)} 0 ${largeArcFlag} ${sweepInner} ${fmt(pInnerStart.x)} ${fmt(pInnerStart.y)}`,
    'Z',
  ].join(' ');
}

/**
 * Computes the midpoint ecliptic longitude of a house bounded by `cuspLon`
 * and `nextCuspLon`, advancing counter-clockwise in increasing zodiac longitude.
 */
export function houseMidpointLon(cuspLon: number, nextCuspLon: number): number {
  const forwardSpan = normalizeDeg(nextCuspLon - cuspLon);
  return normalizeDeg(cuspLon + (forwardSpan === 0 ? 30 : forwardSpan) / 2);
}

/**
 * Iterative circular angular collision-avoidance solver.
 * Spreads clustered planets smoothly around the ring by at least `minGapDeg`
 * while preserving each item's original `longitude` for exact degree ticks and spokes.
 */
export function resolvePlanetDisplayAngles<T extends AngularItem>(
  items: readonly T[],
  minGapDeg = 6.5,
): Array<ResolvedAngularItem<T>> {
  const count = items.length;
  if (count === 0) return [];
  if (count === 1) {
    return [{ ...items[0], displayLongitude: normalizeDeg(items[0].longitude) }];
  }

  // Ensure feasibility on a 360° circle if many bodies are passed.
  const effectiveGap = Math.min(minGapDeg, 350 / count);
  const trueAngles = items.map((item) => normalizeDeg(item.longitude));
  const angles = [...trueAngles];

  const runRelaxation = (iterations: number, springStrength: number): void => {
    for (let iter = 0; iter < iterations; iter++) {
      const deltas = new Array<number>(count).fill(0);
      let anyOverlap = false;

      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
          const diff = shortestAngleDiff(angles[i], angles[j]);
          const absDiff = Math.abs(diff);
          if (absDiff < effectiveGap) {
            anyOverlap = true;
            const overlap = effectiveGap - absDiff;
            // Deterministic tie-break when two bodies sit at the exact same degree
            const dir = diff === 0 ? (trueAngles[i] <= trueAngles[j] ? 1 : -1) : diff > 0 ? 1 : -1;
            const push = overlap * 0.52;
            deltas[i] -= dir * push;
            deltas[j] += dir * push;
          }
        }
      }

      if (springStrength > 0) {
        for (let i = 0; i < count; i++) {
          deltas[i] += shortestAngleDiff(angles[i], trueAngles[i]) * springStrength;
        }
      }

      for (let i = 0; i < count; i++) {
        angles[i] = normalizeDeg(angles[i] + deltas[i]);
      }

      if (!anyOverlap && springStrength === 0) {
        break;
      }
    }
  };

  // Phase 1: Balance mutual repulsion against gentle spring toward true longitudes
  // so stelliums expand symmetrically around their true center.
  runRelaxation(90, 0.06);

  // Phase 2: Strict final separation pass (no spring) to guarantee >= effectiveGap.
  runRelaxation(60, 0);

  return items.map((item, idx) => ({
    ...item,
    displayLongitude: angles[idx],
  }));
}
