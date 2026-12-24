import type { CaseData, DataPoint, PolicyBrief, ViewMode } from './types';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatVal(val: number): string {
  if (Math.abs(val) >= 100) return String(Math.round(val));
  return Number.isInteger(val) ? String(val) : val.toFixed(1);
}

export function renderComparisonChartSVG(
  caseData: CaseData,
  brief: PolicyBrief,
  points: DataPoint[],
  viewMode: ViewMode
): string {
  const isRaw = viewMode === 'raw';

  const startIdx = isRaw ? 0 : Math.max(0, Math.min(brief.framedStartIdx, points.length - 1));
  const endIdx = isRaw
    ? points.length - 1
    : Math.max(startIdx, Math.min(brief.framedEndIdx, points.length - 1));

  // If a market crash shock point was appended at the end, always include it so player sees the shock
  const hasShockAtEnd = points.length > 0 && Boolean(points[points.length - 1].isShock);
  const visibleEndIdx = hasShockAtEnd ? points.length - 1 : endIdx;
  const visiblePoints = points.slice(startIdx, visibleEndIdx + 1);

  let yMin = isRaw ? caseData.rawYMin : brief.framedYMin;
  let yMax = isRaw ? caseData.rawYMax : brief.framedYMax;

  // Ensure shock points stay inside chart bounds
  for (const p of visiblePoints) {
    if (p.value < yMin) yMin = Math.floor(Math.max(0, p.value * 0.85));
    if (p.value > yMax) yMax = Math.ceil(p.value * 1.1);
  }
  if (yMax <= yMin) yMax = yMin + 1;

  const W = 400;
  const H = 148;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xOf = (i: number): number => {
    if (visiblePoints.length <= 1) return padL + plotW * 0.5;
    return padL + (i / (visiblePoints.length - 1)) * plotW;
  };
  const yOf = (val: number): number => {
    const t = (val - yMin) / (yMax - yMin);
    return padT + plotH * (1 - Math.max(0, Math.min(1, t)));
  };

  const strokeColor = isRaw
    ? '#1E3A5F'
    : brief.accent === 'bullish'
      ? '#0F766E'
      : '#B91C1C';

  const fillColor = isRaw
    ? 'rgba(30, 58, 95, 0.11)'
    : brief.accent === 'bullish'
      ? 'rgba(15, 118, 110, 0.14)'
      : 'rgba(185, 28, 28, 0.13)';

  // Gridlines (4 horizontal ticks)
  const ticks = 4;
  let gridSvg = '';
  for (let i = 0; i <= ticks; i++) {
    const val = yMin + ((yMax - yMin) * i) / ticks;
    const y = yOf(val);
    gridSvg += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(20,24,29,0.12)" stroke-dasharray="${i === 0 ? '' : '3 3'}" />`;
    gridSvg += `<text x="${padL - 6}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-family="SpaceMono, monospace" font-size="9.5" fill="#475569">${formatVal(val)}</text>`;
  }

  // Axis truncation zigzag indicator in framed mode when yMin > 0
  let axisBreakSvg = '';
  if (!isRaw && yMin > caseData.rawYMin) {
    const by = padT + plotH - 8;
    axisBreakSvg = `
      <path d="M ${padL - 5} ${by} L ${padL + 4} ${by - 4} L ${padL - 4} ${by - 8} L ${padL + 5} ${by - 12}"
            fill="none" stroke="#C92A2A" stroke-width="1.8" />
    `;
  }

  // Polyline & Area path
  const coords = visiblePoints.map((p, i) => ({
    x: xOf(i),
    y: yOf(p.value),
    p,
  }));

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : '';

  // Points & labels
  let dotsSvg = '';
  for (let i = 0; i < coords.length; i++) {
    const c = coords[i];
    const isShock = Boolean(c.p.isShock);
    const dotColor = isShock ? '#DC2626' : strokeColor;
    const r = isShock ? 5 : 3.6;
    dotsSvg += `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${r}" fill="${isShock ? '#FEE2E2' : '#FFFDF8'}" stroke="${dotColor}" stroke-width="2.2" />`;
    const labelY = c.y < padT + 18 ? c.y + 13 : c.y - 7;
    const labelX = i === 0 ? c.x + 8 : i === coords.length - 1 ? c.x - 6 : c.x;
    dotsSvg += `<text x="${labelX.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" font-family="SpaceMono, monospace" font-size="9.5" font-weight="700" fill="${isShock ? '#B91C1C' : '#14181D'}">${formatVal(c.p.value)}</text>`;
    dotsSvg += `<text x="${c.x.toFixed(1)}" y="${H - 7}" text-anchor="middle" font-family="SpaceMono, monospace" font-size="9" fill="${isShock ? '#B91C1C' : '#475569'}">${escapeHtml(c.p.label)}</text>`;
  }

  // Raw baseline badge vs Framed distortion badge
  const isDateSliced = brief.framedStartIdx > 0 || brief.framedEndIdx < points.length - 1;
  const isAxisTruncated = brief.framedYMin > caseData.rawYMin || brief.framedYMax < caseData.rawYMax * 0.72;
  let badgeText = '';
  let badgeBg = '';
  if (isRaw) {
    badgeText = `RAW BASELINE: 0–${formatVal(yMax)} ${caseData.unit.toUpperCase()}`;
    badgeBg = '#1E3A5F';
  } else if (isAxisTruncated && isDateSliced) {
    badgeText = `FRAMED: ZOOMED AXIS & SLICED DATES`;
    badgeBg = '#92400E';
  } else if (isAxisTruncated) {
    badgeText = `FRAMED Y-AXIS: ${formatVal(yMin)}–${formatVal(yMax)}`;
    badgeBg = brief.accent === 'bullish' ? '#0F766E' : '#991B1B';
  } else if (isDateSliced) {
    badgeText = `FRAMED RANGE: ${visiblePoints[0]?.label ?? ''}–${visiblePoints[visiblePoints.length - 1]?.label ?? ''}`;
    badgeBg = '#92400E';
  } else {
    badgeText = `FRAMED VIEW (${caseData.unit.toUpperCase()})`;
    badgeBg = '#334155';
  }

  return `
    <svg class="brief-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(brief.outlet)} chart">
      <rect x="0" y="0" width="${W}" height="${H}" rx="4" fill="${isRaw ? '#F1F5F9' : '#FAF6EC'}" />
      ${gridSvg}
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#334155" stroke-width="1.2" />
      <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#334155" stroke-width="1.2" />
      ${axisBreakSvg}
      <path d="${areaPath}" fill="${fillColor}" />
      <path d="${linePath}" fill="none" stroke="${strokeColor}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />
      ${dotsSvg}
      <rect x="${W - 196}" y="4" width="188" height="15" rx="3" fill="${badgeBg}" opacity="0.92" />
      <text x="${W - 102}" y="14.5" text-anchor="middle" font-family="SpaceMono, monospace" font-size="8.2" font-weight="700" fill="#FFFFFF">${escapeHtml(badgeText)}</text>
    </svg>
  `;
}

export function renderRawBaselineStrip(caseData: CaseData, points: DataPoint[]): string {
  if (points.length < 2) return '';
  const first = points[0];
  const last = points[points.length - 1];
  const diff = last.value - first.value;
  const pct = first.value !== 0 ? (diff / first.value) * 100 : 0;
  const sign = diff >= 0 ? '+' : '';
  return `
    <div class="raw-stats-strip">
      <span><strong>RAW BASELINE</strong> (${escapeHtml(first.label)}→${escapeHtml(last.label)})</span>
      <span>START: <strong>${formatVal(first.value)}</strong></span>
      <span>END: <strong>${formatVal(last.value)}</strong></span>
      <span>Δ ABS: <strong>${sign}${formatVal(diff)} ${escapeHtml(caseData.unit)}</strong></span>
      <span>Δ REL: <strong>${sign}${pct.toFixed(1)}%</strong></span>
    </div>
  `;
}
