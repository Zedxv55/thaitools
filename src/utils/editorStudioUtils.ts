export interface CollageCell {
  index: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CollageGridOption {
  id: string;
  label: string;
  cols: number;
  rows: number;
  maxSlots: number;
}

export const COLLAGE_PRESETS: readonly CollageGridOption[] = [
  { id: '2h', label: '2 ช่อง แนวนอน (ซ้าย-ขวา)', cols: 2, rows: 1, maxSlots: 2 },
  { id: '2v', label: '2 ช่อง แนวตั้ง (บน-ล่าง)', cols: 1, rows: 2, maxSlots: 2 },
  { id: '3h', label: '3 ช่อง แนวนอน', cols: 3, rows: 1, maxSlots: 3 },
  { id: '4g', label: '4 ช่อง ตาราง 2×2', cols: 2, rows: 2, maxSlots: 4 },
  { id: '6g', label: '6 ช่อง ตาราง 3×2', cols: 3, rows: 2, maxSlots: 6 },
  { id: '9g', label: '9 ช่อง ตาราง 3×3', cols: 3, rows: 3, maxSlots: 9 },
] as const;

export function computeCollageCells(params: {
  canvasW: number;
  canvasH: number;
  cols: number;
  rows: number;
  gap: number;
  padding: number;
}): CollageCell[] {
  const { canvasW, canvasH, cols, rows, gap, padding } = params;
  if (canvasW <= 0 || canvasH <= 0 || cols <= 0 || rows <= 0) return [];
  const safePad = Math.max(0, padding);
  const safeGap = Math.max(0, gap);
  const innerW = Math.max(10, canvasW - safePad * 2 - safeGap * (cols - 1));
  const innerH = Math.max(10, canvasH - safePad * 2 - safeGap * (rows - 1));
  const cellW = innerW / cols;
  const cellH = innerH / rows;
  const cells: CollageCell[] = [];
  let index = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push({
        index,
        x: Math.round(safePad + c * (cellW + safeGap)),
        y: Math.round(safePad + r * (cellH + safeGap)),
        w: Math.round(cellW),
        h: Math.round(cellH),
      });
      index++;
    }
  }
  return cells;
}

export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export const DEFAULT_CHART_COLORS = [
  '#0d9488',
  '#2563eb',
  '#d97706',
  '#dc2626',
  '#7c3aed',
  '#059669',
  '#db2777',
  '#0284c7',
] as const;

export function parseChartSeriesCsv(raw: string): ChartDataPoint[] {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const items: ChartDataPoint[] = [];
  lines.forEach((line, idx) => {
    const parts = line.split(/[,\t|]/);
    if (parts.length >= 2) {
      const label = parts[0].trim();
      const val = Number(parts[1].trim().replace(/,/g, ''));
      if (label && Number.isFinite(val)) {
        items.push({
          label,
          value: val,
          color: DEFAULT_CHART_COLORS[idx % DEFAULT_CHART_COLORS.length],
        });
      }
    }
  });
  return items;
}

export function computePieAngles(points: readonly ChartDataPoint[]): Array<{
  label: string;
  value: number;
  percent: number;
  startAngle: number;
  endAngle: number;
  color: string;
}> {
  const positive = points.filter((p) => p.value > 0);
  const total = positive.reduce((s, p) => s + p.value, 0);
  if (total <= 0) return [];
  let cursor = -Math.PI / 2;
  return positive.map((p, idx) => {
    const ratio = p.value / total;
    const sweep = ratio * Math.PI * 2;
    const startAngle = cursor;
    const endAngle = cursor + sweep;
    cursor = endAngle;
    return {
      label: p.label,
      value: p.value,
      percent: Math.round(ratio * 1000) / 10,
      startAngle,
      endAngle,
      color: p.color || DEFAULT_CHART_COLORS[idx % DEFAULT_CHART_COLORS.length],
    };
  });
}

export function wrapCanvasLines(
  text: string,
  maxCharsPerLine: number,
): string[] {
  const limit = Math.max(8, Math.round(maxCharsPerLine));
  const paragraphs = text.split(/\r?\n/);
  const out: string[] = [];
  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      out.push('');
      continue;
    }
    const seg =
      typeof Intl !== 'undefined' && 'Segmenter' in Intl
        ? Array.from(new Intl.Segmenter('th', { granularity: 'word' }).segment(trimmed)).map(
            (s) => s.segment,
          )
        : trimmed.split(/(\s+)/);
    let current = '';
    for (const token of seg) {
      if ((current + token).length > limit && current.trim().length > 0) {
        out.push(current.trimEnd());
        current = token.trimStart();
      } else {
        current += token;
      }
    }
    if (current.trim().length > 0) {
      out.push(current.trimEnd());
    }
  }
  return out.length > 0 ? out : [''];
}

export function buildBadgeSvgString(params: {
  topText: string;
  bottomText: string;
  centerText: string;
  ringColor: string;
  fillColor: string;
  textColor: string;
  size?: number;
}): string {
  const s = params.size ?? 320;
  const cx = s / 2;
  const rOuter = s * 0.44;
  const rInner = s * 0.31;
  const rText = s * 0.365;
  const esc = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
  <defs>
    <path id="topArc" d="M ${cx - rText},${cx} A ${rText},${rText} 0 1,1 ${cx + rText},${cx}" />
    <path id="botArc" d="M ${cx + rText},${cx} A ${rText},${rText} 0 1,1 ${cx - rText},${cx}" />
  </defs>
  <circle cx="${cx}" cy="${cx}" r="${rOuter}" fill="${esc(params.fillColor)}" stroke="${esc(params.ringColor)}" stroke-width="${Math.round(s * 0.035)}" />
  <circle cx="${cx}" cy="${cx}" r="${rInner}" fill="none" stroke="${esc(params.ringColor)}" stroke-width="${Math.round(s * 0.012)}" stroke-dasharray="6 4" />
  <text fill="${esc(params.textColor)}" font-size="${Math.round(s * 0.075)}" font-weight="700" font-family="sans-serif" letter-spacing="2">
    <textPath href="#topArc" startOffset="50%" text-anchor="middle">${esc(params.topText)}</textPath>
  </text>
  <text fill="${esc(params.textColor)}" font-size="${Math.round(s * 0.068)}" font-weight="700" font-family="sans-serif" letter-spacing="2">
    <textPath href="#botArc" startOffset="50%" text-anchor="middle">${esc(params.bottomText)}</textPath>
  </text>
  <text x="${cx}" y="${cx + s * 0.04}" fill="${esc(params.textColor)}" font-size="${Math.round(s * 0.14)}" font-weight="800" font-family="sans-serif" text-anchor="middle">${esc(params.centerText)}</text>
</svg>`;
}
