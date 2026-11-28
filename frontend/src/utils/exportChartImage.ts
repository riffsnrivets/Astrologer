/**
 * Export helpers for downloading `<ZodiacWheel />` as standalone SVG or high-DPI PNG.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const XLINK_NS = 'http://www.w3.org/1999/xlink';

function ensureExtension(filename: string, ext: '.svg' | '.png'): string {
  const trimmed = filename.trim() || 'astrologer-chart';
  return trimmed.toLowerCase().endsWith(ext) ? trimmed : `${trimmed}${ext}`;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function parseViewBoxSize(svgEl: SVGSVGElement): { width: number; height: number } {
  const vb = svgEl.viewBox?.baseVal;
  if (vb && vb.width > 0 && vb.height > 0) {
    return { width: vb.width, height: vb.height };
  }
  const attrWidth = Number(svgEl.getAttribute('width'));
  const attrHeight = Number(svgEl.getAttribute('height'));
  return {
    width: Number.isFinite(attrWidth) && attrWidth > 0 ? attrWidth : 760,
    height: Number.isFinite(attrHeight) && attrHeight > 0 ? attrHeight : 760,
  };
}

function prepareClonedSvg(
  svgEl: SVGSVGElement,
  targetWidth: number,
  targetHeight: number,
): { serialized: string; backgroundColor: string } {
  const cloned = svgEl.cloneNode(true) as SVGSVGElement;
  const theme = svgEl.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  const backgroundColor = theme === 'light' ? '#fdfbf7' : '#090d1a';

  cloned.setAttribute('xmlns', SVG_NS);
  cloned.setAttribute('xmlns:xlink', XLINK_NS);
  cloned.setAttribute('width', String(targetWidth));
  cloned.setAttribute('height', String(targetHeight));
  cloned.removeAttribute('class');

  // Inject crisp standalone font fallback rules so external SVG viewers & Canvas render glyphs cleanly
  const styleEl = document.createElementNS(SVG_NS, 'style');
  styleEl.textContent = `
    text, tspan {
      font-family: "Segoe UI Symbol", "Apple Symbols", "Noto Sans Symbols", "Inter", system-ui, -apple-system, sans-serif;
      font-variant-emoji: text;
    }
  `;
  cloned.insertBefore(styleEl, cloned.firstChild);

  // Guarantee an opaque background rectangle if none is present
  const hasBackgroundRect = Array.from(cloned.children).some(
    (child) =>
      child.tagName.toLowerCase() === 'rect' &&
      child.getAttribute('x') === '0' &&
      child.getAttribute('y') === '0',
  );
  if (!hasBackgroundRect) {
    const bgRect = document.createElementNS(SVG_NS, 'rect');
    bgRect.setAttribute('x', '0');
    bgRect.setAttribute('y', '0');
    bgRect.setAttribute('width', String(parseViewBoxSize(svgEl).width));
    bgRect.setAttribute('height', String(parseViewBoxSize(svgEl).height));
    bgRect.setAttribute('fill', backgroundColor);
    cloned.insertBefore(bgRect, styleEl.nextSibling);
  }

  const serializer = new XMLSerializer();
  const svgMarkup = serializer.serializeToString(cloned);
  const serialized = `<?xml version="1.0" encoding="UTF-8"?>\n${svgMarkup}`;

  return { serialized, backgroundColor };
}

/**
 * Serializes the Zodiac SVG element to a standalone `.svg` file and downloads it.
 */
export function downloadChartAsSvg(svgElementId: string, filename: string): boolean {
  const element = document.getElementById(svgElementId);
  if (!(element instanceof SVGSVGElement)) {
    console.error(`[exportChartImage] SVG element "#${svgElementId}" not found.`);
    return false;
  }

  const { width, height } = parseViewBoxSize(element);
  const { serialized } = prepareClonedSvg(element, width, height);
  const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
  triggerDownload(blob, ensureExtension(filename, '.svg'));
  return true;
}

/**
 * Renders the Zodiac SVG element onto a high-DPI `<canvas>` (defaulting to 1600×1600)
 * with inline fonts and background, then triggers a `.png` file download.
 */
export async function downloadChartAsPng(
  svgElementId: string,
  filename: string,
  scale?: number,
): Promise<boolean> {
  const element = document.getElementById(svgElementId);
  if (!(element instanceof SVGSVGElement)) {
    console.error(`[exportChartImage] SVG element "#${svgElementId}" not found.`);
    return false;
  }

  const { width, height } = parseViewBoxSize(element);
  const effectiveScale =
    scale !== undefined && Number.isFinite(scale) && scale > 0
      ? scale
      : 1600 / Math.max(width, 1);

  const targetWidth = Math.round(width * effectiveScale);
  const targetHeight = Math.round(height * effectiveScale);
  const { serialized, backgroundColor } = prepareClonedSvg(
    element,
    targetWidth,
    targetHeight,
  );

  const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.decoding = 'sync';
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('SVG rasterization failed.'));
      image.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context.');
    }

    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Canvas PNG encoding returned null.'));
          }
        },
        'image/png',
        1.0,
      );
    });

    triggerDownload(pngBlob, ensureExtension(filename, '.png'));
    return true;
  } catch (err) {
    console.error('[exportChartImage] PNG export failed:', err);
    return false;
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
