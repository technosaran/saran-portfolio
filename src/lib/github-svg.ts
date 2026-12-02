import { escapeXml } from '@/lib/security/sanitize';

export interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

export function generateContributionSvg(
  username: string,
  totalContributions: number,
  contributions: ContributionDay[]
): string {
  const cellSize = 10;
  const cellGap = 3;
  const leftPadding = 32;
  const topPadding = 24;
  const bottomPadding = 22;

  const safeUsername = escapeXml(
    typeof username === 'string' && username.trim() ? username.trim().slice(0, 64) : 'technosaran'
  );
  const safeTotal = Number.isFinite(Number(totalContributions))
    ? Math.max(0, Math.floor(Number(totalContributions)))
    : 0;

  // Modern Cyber Cyan / Obsidian Palette
  const themeColors = [
    '#151a2a', // Level 0: visible obsidian empty cell
    '#0e3a56', // Level 1: subtle cyan-slate
    '#0284c7', // Level 2: deep cyber cyan
    '#0ea5e9', // Level 3: radiant sky
    '#38bdf8', // Level 4: high-voltage cyan
  ];

  // We need 53 weeks, 7 days per week
  const numWeeks = 53;
  const totalDays = numWeeks * 7;

  // Normalize days: ensure we have 371 days ending at current week
  let dayList: ContributionDay[] = Array.isArray(contributions) ? [...contributions] : [];
  if (dayList.length > 0) {
    const firstDay = new Date(dayList[0].date);
    const startPadCount = Number.isNaN(firstDay.getTime()) ? 0 : firstDay.getUTCDay();
    if (startPadCount > 0) {
      const padding: ContributionDay[] = Array.from({ length: startPadCount }, (_, i) => ({
        date: `pad-start-${i}`,
        count: 0,
        level: 0,
      }));
      dayList = [...padding, ...dayList];
    }
  }
  if (dayList.length < totalDays) {
    const endPadCount = totalDays - dayList.length;
    const padding: ContributionDay[] = Array.from({ length: endPadCount }, (_, i) => ({
      date: `pad-end-${i}`,
      count: 0,
      level: 0,
    }));
    dayList = [...dayList, ...padding];
  } else if (dayList.length > totalDays) {
    dayList = dayList.slice(dayList.length - totalDays);
  }

  const svgWidth = leftPadding + numWeeks * (cellSize + cellGap) + 28;
  const svgHeight = topPadding + 7 * (cellSize + cellGap) + bottomPadding;

  // Month labels: dynamically placed at the start of each month
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthLabelsList: { text: string; x: number }[] = [];
  let lastMonth = -1;
  let lastLabelWeek = -10;

  for (let week = 0; week < numWeeks; week++) {
    const firstDayOfWeek = dayList[week * 7];
    if (firstDayOfWeek && typeof firstDayOfWeek.date === 'string' && !firstDayOfWeek.date.startsWith('pad')) {
      const d = new Date(firstDayOfWeek.date);
      if (!Number.isNaN(d.getTime())) {
        const m = d.getUTCMonth();
        if (m !== lastMonth && week - lastLabelWeek >= 3 && week < numWeeks - 2) {
          const x = leftPadding + week * (cellSize + cellGap);
          monthLabelsList.push({ text: monthNames[m], x });
          lastMonth = m;
          lastLabelWeek = week;
        }
      }
    }
  }

  const monthLabelsSvg = monthLabelsList
    .map(
      (item) =>
        `<text x="${item.x}" y="14" fill="#94a3b8" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', monospace" font-size="10" font-weight="500">${escapeXml(item.text)}</text>`
    )
    .join('\n');

  // Day labels (Mon, Wed, Fri)
  const dayLabels = [
    { label: 'Mon', y: topPadding + 1 * (cellSize + cellGap) + 8 },
    { label: 'Wed', y: topPadding + 3 * (cellSize + cellGap) + 8 },
    { label: 'Fri', y: topPadding + 5 * (cellSize + cellGap) + 8 },
  ];
  const dayLabelsSvg = dayLabels
    .map(
      (d) =>
        `<text x="4" y="${d.y}" fill="#94a3b8" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', monospace" font-size="9">${escapeXml(d.label)}</text>`
    )
    .join('\n');

  // Cells
  let cellsSvg = '';
  for (let week = 0; week < numWeeks; week++) {
    for (let day = 0; day < 7; day++) {
      const idx = week * 7 + day;
      const item = dayList[idx] || { count: 0, level: 0, date: '' };
      const x = leftPadding + week * (cellSize + cellGap);
      const y = topPadding + day * (cellSize + cellGap);

      const safeLevel = Number.isFinite(Number(item.level))
        ? Math.min(Math.max(Math.floor(Number(item.level)), 0), 4)
        : 0;
      const safeCount = Number.isFinite(Number(item.count))
        ? Math.max(0, Math.floor(Number(item.count)))
        : 0;
      const rawDate = typeof item.date === 'string' ? item.date.slice(0, 64) : '';
      const safeDate = escapeXml(rawDate);
      const safeCountStr = escapeXml(safeCount);

      const color = themeColors[safeLevel];
      const title = safeDate ? `${safeCountStr} contributions on ${safeDate}` : '';

      cellsSvg += `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="2" fill="${color}" data-count="${safeCountStr}" data-date="${safeDate}"><title>${title}</title></rect>\n`;
    }
  }

  // Legend
  const legendX = svgWidth - 114;
  const legendY = svgHeight - 11;
  const legendSvg = `
    <text x="${legendX - 30}" y="${legendY + 7}" fill="#94a3b8" font-family="monospace" font-size="9">Less</text>
    ${themeColors.map((c, i) => `<rect x="${legendX + i * 11}" y="${legendY}" width="8" height="8" rx="1.5" fill="${c}"/>`).join('')}
    <text x="${legendX + 5 * 11 + 5}" y="${legendY + 7}" fill="#94a3b8" font-family="monospace" font-size="9">More</text>
  `;

  // Summary header / footer
  const summaryY = svgHeight - 8;
  const summarySvg = `
    <text x="${leftPadding}" y="${summaryY}" fill="#cbd5e1" font-family="monospace" font-size="10" font-weight="bold">
      ${escapeXml(safeTotal)} contributions in the last year
    </text>
  `;

  return `
<svg version="1.1" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="GitHub contribution chart for ${safeUsername}" width="100%" height="100%" viewBox="0 0 ${svgWidth} ${svgHeight}">
  <style>
    rect { transition: transform 0.15s ease, opacity 0.15s ease; }
    rect:hover { opacity: 0.8; stroke: #93c5fd; stroke-width: 1px; }
  </style>
  <rect width="100%" height="100%" fill="transparent"/>
  ${monthLabelsSvg}
  ${dayLabelsSvg}
  ${cellsSvg}
  ${summarySvg}
  ${legendSvg}
</svg>
  `.trim();
}
