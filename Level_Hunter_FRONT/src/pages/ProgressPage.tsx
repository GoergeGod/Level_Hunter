import { useParams, Link } from "react-router-dom";
import { useMartialArtProgress } from "../hooks/useProgress";
import { SkillCard } from "../components/progress/SkillCard";
import { LevelBadge } from "../components/progress/LevelBadge";
import type { SkillLevel } from "../types/api";

const LEVEL_ORDER: SkillLevel[] = ["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"];

export function ProgressPage() {
  const { martialArtId } = useParams<{ martialArtId: string }>();
  const { data, isLoading, isError } = useMartialArtProgress(martialArtId ?? "");

  if (isLoading) {
    return <p className="text-neutral-500">Cargando progreso...</p>;
  }

  if (isError || !data) {
    return (
      <div className="text-center py-16">
        <p className="text-neutral-400 mb-4">No se pudo cargar el progreso.</p>
        <Link to="/dashboard" className="text-orange-400 hover:text-orange-300 text-sm">
          ← Volver al dashboard
        </Link>
      </div>
    );
  }

  const overallPct =
    data.skills.length > 0
      ? Math.round(data.skills.reduce((sum, s) => sum + s.percentage, 0) / data.skills.length)
      : 0;

  const totalSubSkills = data.skills.reduce((sum, s) => sum + (s.skill.subSkills?.length ?? 0), 0);
  const completedSubSkills = data.skills.reduce((sum, s) => sum + s.completedSubSkills.length, 0);
  const masteredSkills = data.skills.filter((s) => s.percentage === 100).length;

  // Count skills per level
  const levelCounts = data.skills.reduce<Record<SkillLevel, number>>(
    (acc, s) => { acc[s.level]++; return acc; },
    { BEGINNER: 0, INTERMEDIATE: 0, ADVANCED: 0, EXPERT: 0 }
  );

  // Sort: in-progress first (>0 and <100), then not started (0), then mastered (100)
  const sorted = [...data.skills].sort((a, b) => {
    const rank = (pct: number) => pct === 0 ? 1 : pct === 100 ? 2 : 0;
    return rank(a.percentage) - rank(b.percentage) || b.percentage - a.percentage;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link to="/dashboard" className="text-xs text-neutral-500 hover:text-neutral-300 mb-2 inline-block">
            ← Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-neutral-100">{data.martialArt.name}</h1>
          {data.martialArt.description && (
            <p className="text-neutral-500 text-sm mt-1">{data.martialArt.description}</p>
          )}
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-xs text-neutral-500 uppercase tracking-wider">Progreso general</p>
          <p className="text-4xl font-bold text-orange-400">{overallPct}%</p>
        </div>
      </div>

      {/* Overall progress bar */}
      <div>
        <div className="h-2.5 bg-neutral-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-orange-500 rounded-full transition-all duration-500"
            style={{ width: `${overallPct}%` }}
          />
        </div>
      </div>

      {/* Stats grid */}
      {data.skills.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
            <p className="text-xs text-neutral-500 uppercase tracking-wider">Skills totales</p>
            <p className="text-2xl font-bold text-neutral-100 mt-1">{data.skills.length}</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
            <p className="text-xs text-neutral-500 uppercase tracking-wider">Dominados</p>
            <p className="text-2xl font-bold text-yellow-400 mt-1">{masteredSkills}</p>
            <p className="text-xs text-neutral-600 mt-0.5">al 100%</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
            <p className="text-xs text-neutral-500 uppercase tracking-wider">Sub-skills</p>
            <p className="text-2xl font-bold text-neutral-100 mt-1">
              {completedSubSkills}
              <span className="text-base font-normal text-neutral-500">/{totalSubSkills}</span>
            </p>
            <p className="text-xs text-neutral-600 mt-0.5">completados</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
            <p className="text-xs text-neutral-500 uppercase tracking-wider">En progreso</p>
            <p className="text-2xl font-bold text-orange-400 mt-1">
              {data.skills.filter((s) => s.percentage > 0 && s.percentage < 100).length}
            </p>
            <p className="text-xs text-neutral-600 mt-0.5">skills activos</p>
          </div>
        </div>
      )}

      {/* Level distribution */}
      {data.skills.length > 0 && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
          <p className="text-xs text-neutral-500 uppercase tracking-wider mb-3">Distribución por nivel</p>
          <div className="flex flex-wrap gap-3">
            {LEVEL_ORDER.map((level) => (
              levelCounts[level] > 0 && (
                <div key={level} className="flex items-center gap-2">
                  <LevelBadge level={level} />
                  <span className="text-sm font-semibold text-neutral-300">{levelCounts[level]}</span>
                </div>
              )
            ))}
          </div>
        </div>
      )}

      {/* Skills list */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-neutral-100">
          Skills ({data.skills.length})
        </h2>
      </div>

      {data.skills.length === 0 ? (
        <div className="bg-neutral-900 border border-dashed border-neutral-700 rounded-xl p-8 text-center">
          <p className="text-neutral-400 text-sm">
            No hay skills registrados para este arte marcial todavía.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sorted.map((sp) => (
            <SkillCard key={sp.skill.id} progress={sp} martialArtId={martialArtId ?? ""} />
          ))}
        </div>
      )}
    </div>
  );
}
