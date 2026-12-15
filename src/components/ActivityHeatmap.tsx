'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { ActivityCalendarDay } from '@/services/github.service';

interface ActivityHeatmapProps {
  title: string;
  unitSingular: string;
  unitPlural: string;
  days: ActivityCalendarDay[];
  theme: 'cyan' | 'amber';
  defaultBadge: string;
}

const WINDOW_WEEKS = 24;
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const THEME_PALETTES = {
  cyan: {
    levels: [
      'bg-[#131826]',
      'bg-[#0e4466]',
      'bg-[#0284c7]',
      'bg-[#0ea5e9]',
      'bg-[#38bdf8]',
    ],
    ring: 'hover:ring-cyan-300 focus-visible:ring-cyan-300',
    badgeText: 'text-cyan-300',
  },
  amber: {
    levels: [
      'bg-[#131826]',
      'bg-[#5c2f09]',
      'bg-[#b45309]',
      'bg-[#f59e0b]',
      'bg-[#fbbf24]',
    ],
    ring: 'hover:ring-amber-300 focus-visible:ring-amber-300',
    badgeText: 'text-amber-300',
  },
} as const;

interface GridCell {
  date: string;
  count: number;
  level: number;
  formattedDate: string;
  isFuture: boolean;
}

function formatReadableDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return `${MONTH_NAMES[parsed.getUTCMonth()]} ${parsed.getUTCDate()}, ${parsed.getUTCFullYear()}`;
}

export default function ActivityHeatmap({
  title,
  unitSingular,
  unitPlural,
  days,
  theme,
  defaultBadge,
}: ActivityHeatmapProps) {
  const [hoveredCell, setHoveredCell] = useState<GridCell | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const palette = THEME_PALETTES[theme];

  const { weeks, monthLabels, windowTotal } = useMemo(() => {
    const dayMap = new Map<string, { count: number; level: number }>();
    let latestIso = '';

    for (const d of days) {
      if (!d.date) continue;
      const count = Math.max(0, Math.floor(Number(d.count) || 0));
      const prev = dayMap.get(d.date);
      const nextCount = (prev?.count || 0) + count;
      const nextLevel = Math.max(
        prev?.level || 0,
        Math.min(4, Math.max(0, Math.floor(Number(d.level) || 0)))
      );
      dayMap.set(d.date, {
        count: nextCount,
        level:
          nextLevel > 0
            ? nextLevel
            : nextCount >= 15
              ? 4
              : nextCount >= 8
                ? 3
                : nextCount >= 4
                  ? 2
                  : nextCount > 0
                    ? 1
                    : 0,
      });
      if (d.date > latestIso) {
        latestIso = d.date;
      }
    }

    const todayIso = new Date().toISOString().slice(0, 10);
    const anchorDate =
      latestIso && latestIso > todayIso
        ? new Date(`${latestIso}T00:00:00Z`)
        : new Date(`${todayIso}T00:00:00Z`);

    const end = new Date(anchorDate);
    end.setUTCDate(end.getUTCDate() + (6 - end.getUTCDay()));

    const start = new Date(end);
    start.setUTCDate(end.getUTCDate() - (WINDOW_WEEKS * 7 - 1));

    const builtWeeks: GridCell[][] = [];
    const labels: Array<{ weekIndex: number; label: string }> = [];
    let lastMonth = -1;
    let lastLabelWeek = -4;
    let totalInWindow = 0;

    const cursor = new Date(start);
    for (let w = 0; w < WINDOW_WEEKS; w++) {
      const col: GridCell[] = [];
      for (let d = 0; d < 7; d++) {
        const iso = cursor.toISOString().slice(0, 10);
        const m = cursor.getUTCMonth();

        if (d === 0 && m !== lastMonth && w - lastLabelWeek >= 3 && w < WINDOW_WEEKS - 1) {
          labels.push({ weekIndex: w, label: MONTH_NAMES[m] });
          lastMonth = m;
          lastLabelWeek = w;
        }

        const entry = dayMap.get(iso);
        const count = entry?.count || 0;
        const level = entry?.level || 0;
        const isFuture = iso > anchorDate.toISOString().slice(0, 10);

        if (!isFuture) {
          totalInWindow += count;
        }

        col.push({
          date: iso,
          count,
          level,
          formattedDate: formatReadableDate(iso),
          isFuture,
        });

        cursor.setUTCDate(cursor.getUTCDate() + 1);
      }
      builtWeeks.push(col);
    }

    return { weeks: builtWeeks, monthLabels: labels, windowTotal: totalInWindow };
  }, [days]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [weeks]);

  const activeStatus = hoveredCell
    ? `${hoveredCell.count} ${hoveredCell.count === 1 ? unitSingular : unitPlural} · ${hoveredCell.formattedDate}`
    : windowTotal > 0
      ? `${windowTotal} ${windowTotal === 1 ? unitSingular : unitPlural} (6 mo)`
      : defaultBadge;

  const monthByWeek = useMemo(() => {
    const map = new Map<number, string>();
    for (const item of monthLabels) {
      map.set(item.weekIndex, item.label);
    }
    return map;
  }, [monthLabels]);

  return (
    <div className="rounded-xl border border-[#1c2236] bg-[#080a11] p-3.5 space-y-2.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[11px] font-mono text-zinc-400">{title}</span>
          <span className="text-zinc-600" aria-hidden="true">·</span>
          <span className={`text-xs font-mono font-medium tabular-nums truncate ${palette.badgeText}`}>
            {activeStatus}
          </span>
        </div>
      </div>

      {/* Scrollable 6-Month Heatmap Grid */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none sm:hidden absolute inset-y-0 left-[26px] w-4 bg-gradient-to-r from-[#080a11] to-transparent z-[5]"
        />
        <div
          ref={scrollRef}
          tabIndex={0}
          aria-label={`${title} 6-month activity heatmap`}
          className="overflow-x-auto p-0.5 pb-1.5 -m-0.5 rounded-md"
        >
          <div className="grid grid-cols-[26px_minmax(0,1fr)] gap-x-2 gap-y-1 min-w-[404px]">
            <div className="sticky left-0 z-10 bg-[#080a11]" aria-hidden="true" />

            {/* Month Row */}
            <div
              className="grid gap-[3px] text-[10px] font-mono text-zinc-400 leading-none select-none h-3"
              style={{ gridTemplateColumns: `repeat(${WINDOW_WEEKS}, minmax(0, 1fr))` }}
            >
              {weeks.map((_, idx) => (
                <span key={idx} className="truncate overflow-visible whitespace-nowrap">
                  {monthByWeek.get(idx) || ''}
                </span>
              ))}
            </div>

            <div className="sticky left-0 z-10 bg-[#080a11] pr-1 grid grid-rows-7 gap-[3px] text-[10px] font-mono text-zinc-400 leading-none select-none">
              <span />
              <span className="flex items-center">Mon</span>
              <span />
              <span className="flex items-center">Wed</span>
              <span />
              <span className="flex items-center">Fri</span>
              <span />
            </div>

          {/* Day Cells */}
          <div
            className="grid gap-[3px]"
            style={{ gridTemplateColumns: `repeat(${WINDOW_WEEKS}, minmax(0, 1fr))` }}
            onMouseLeave={() => setHoveredCell(null)}
          >
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-[3px]">
                {week.map((cell) => {
                  const colorClass = cell.isFuture
                    ? 'bg-transparent pointer-events-none'
                    : palette.levels[cell.level] || palette.levels[0];
                  const isHovered = hoveredCell?.date === cell.date;

                  return (
                    <button
                      key={cell.date}
                      type="button"
                      disabled={cell.isFuture}
                      aria-label={
                        cell.isFuture
                          ? undefined
                          : `${cell.count} ${cell.count === 1 ? unitSingular : unitPlural} on ${cell.formattedDate}`
                      }
                      onMouseEnter={() => !cell.isFuture && setHoveredCell(cell)}
                      onFocus={() => !cell.isFuture && setHoveredCell(cell)}
                      onBlur={() => setHoveredCell(null)}
                      className={`aspect-square w-full rounded-[2px] transition-transform duration-100 focus:outline-none ${colorClass} ${
                        !cell.isFuture ? `${palette.ring} hover:ring-1 focus-visible:ring-1 cursor-pointer` : ''
                      } ${isHovered ? 'scale-125 z-10' : ''}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
          </div>
        </div>
      </div>

      {/* Legend & Mobile Scroll Cue */}
      <div className="flex items-center justify-between sm:justify-end gap-2 text-[10px] font-mono text-zinc-500">
        <span className="sm:hidden text-zinc-400">← Swipe earlier</span>
        <div className="flex items-center gap-1">
          <span>Less</span>
          {palette.levels.map((cls, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={`h-2.5 w-2.5 rounded-[2px] ${cls}`}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
