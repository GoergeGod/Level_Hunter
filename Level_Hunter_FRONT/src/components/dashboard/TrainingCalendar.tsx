import { cloneElement, useState, useMemo } from "react";
import { ActivityCalendar } from "react-activity-calendar";
import type { Session, CalendarDay } from "../../types/api";

interface Props {
  sessions: Session[];
}

interface TooltipState {
  date: string;
  x: number;
  y: number;
}

function buildCalendarData(sessions: Session[], year: number): CalendarDay[] {
  const map = new Map<string, number>();
  for (const s of sessions) {
    const date = s.date.slice(0, 10);
    if (date.startsWith(`${year}-`)) {
      map.set(date, (map.get(date) ?? 0) + s.durationMin);
    }
  }

  const now = new Date();
  const currentYear = now.getFullYear();
  const yearStart = `${year}-01-01`;
  const yearEnd = year === currentYear ? now.toISOString().slice(0, 10) : `${year}-12-31`;

  const entries: CalendarDay[] = [];
  if (!map.has(yearStart)) entries.push({ date: yearStart, count: 0, level: 0 });

  for (const [date, count] of map.entries()) {
    const level = count < 30 ? 1 : count < 60 ? 2 : count < 90 ? 3 : 4;
    entries.push({ date, count, level });
  }

  if (!map.has(yearEnd)) entries.push({ date: yearEnd, count: 0, level: 0 });

  return [...new Map(entries.map((d) => [d.date, d])).values()].sort((a, b) =>
    a.date.localeCompare(b.date)
  );
}

function buildDayMap(sessions: Session[]): Map<string, Session[]> {
  const map = new Map<string, Session[]>();
  for (const s of sessions) {
    const date = s.date.slice(0, 10);
    if (!map.has(date)) map.set(date, []);
    map.get(date)!.push(s);
  }
  return map;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function TrainingCalendar({ sessions }: Props) {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  // Get all years that have sessions, plus current year
  const availableYears = useMemo(() => {
    const years = new Set<number>([currentYear]);
    for (const s of sessions) {
      years.add(Number(s.date.slice(0, 4)));
    }
    return [...years].sort((a, b) => b - a); // descending
  }, [sessions, currentYear]);

  const data = useMemo(
    () => buildCalendarData(sessions, selectedYear),
    [sessions, selectedYear]
  );

  const dayMap = useMemo(() => buildDayMap(sessions), [sessions]);

  const tooltipSessions = tooltip ? (dayMap.get(tooltip.date) ?? []) : [];

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-neutral-400 uppercase tracking-wider">
          Actividad de entrenamiento
        </h2>
        {/* Year selector */}
        <div className="flex items-center gap-1">
          {availableYears.map((year) => (
            <button
              key={year}
              onClick={() => setSelectedYear(year)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                selectedYear === year
                  ? "bg-orange-600 text-white"
                  : "text-neutral-500 hover:text-neutral-300"
              }`}
            >
              {year}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <ActivityCalendar
          data={data}
          colorScheme="dark"
          theme={{
            dark: ["#1a1a1a", "#7c2d12", "#c2410c", "#ea580c", "#fb923c"],
          }}
          labels={{
            legend: { less: "Menos", more: "Más" },
            months: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
            weekdays: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
            totalCount: "{{count}} minutos entrenados en {{year}}",
          }}
          renderBlock={(block, activity) => {
            if (!dayMap.has(activity.date)) return block;
            return cloneElement(block, {
              onMouseEnter: (e: MouseEvent) =>
                setTooltip({ date: activity.date, x: e.clientX, y: e.clientY }),
              onMouseMove: (e: MouseEvent) =>
                setTooltip((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY } : null)),
              onMouseLeave: () => setTooltip(null),
              style: { ...block.props?.style, cursor: "pointer" },
            });
          }}
        />
      </div>

      {/* Tooltip */}
      {tooltip && tooltipSessions.length > 0 && (
        <div
          className="fixed z-50 pointer-events-none"
          style={{ left: tooltip.x + 12, top: tooltip.y - 8 }}
        >
          <div className="bg-neutral-800 border border-neutral-700 rounded-lg p-3 shadow-xl w-56">
            <p className="text-xs font-semibold text-neutral-200 mb-2 capitalize">
              {formatDate(tooltip.date)}
            </p>
            <div className="space-y-2">
              {tooltipSessions.map((s) => (
                <div key={s.id}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-orange-400">
                      {s.userMartialArt.martialArt.name}
                    </span>
                    <span className="text-xs text-neutral-500">{s.durationMin} min</span>
                  </div>
                  {s.practicedSubSkills && s.practicedSubSkills.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {s.practicedSubSkills.map((p) => (
                        <span
                          key={p.subSkillId}
                          className="text-xs px-1.5 py-0.5 bg-neutral-700 text-neutral-300 rounded"
                        >
                          {p.subSkill.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
