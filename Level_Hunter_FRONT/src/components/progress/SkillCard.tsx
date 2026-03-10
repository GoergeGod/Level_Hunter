import type { UserSkillProgress } from "../../types/api";
import { LevelBadge } from "./LevelBadge";
import { SubSkillChecklist } from "./SubSkillChecklist";

// Must match backend constants
const TARGET_SESSIONS = 100;
const LEVEL_THRESHOLDS = { INTERMEDIATE: 10, ADVANCED: 30, EXPERT: 60 };

interface Props {
  progress: UserSkillProgress;
  martialArtId: string;
}

export function SkillCard({ progress, martialArtId }: Props) {
  const isMastered = progress.percentage === 100;
  const totalSubs = progress.skill.subSkills?.length ?? 0;
  const checkedSubs = progress.completedSubSkills.length;

  const totalSessions = Object.values(progress.subSkillSessionCounts).reduce(
    (a, b) => a + b,
    0
  );

  // Next level threshold for the progress hint
  const avgSessions =
    totalSubs > 0
      ? Object.values(progress.subSkillSessionCounts).reduce((a, b) => a + b, 0) / totalSubs
      : 0;

  const nextThreshold =
    progress.level === "BEGINNER"
      ? LEVEL_THRESHOLDS.INTERMEDIATE
      : progress.level === "INTERMEDIATE"
      ? LEVEL_THRESHOLDS.ADVANCED
      : progress.level === "ADVANCED"
      ? LEVEL_THRESHOLDS.EXPERT
      : TARGET_SESSIONS;

  const sessionsToNext = Math.max(0, Math.ceil(nextThreshold - avgSessions));

  return (
    <div
      className={`bg-neutral-900 border rounded-xl p-5 transition-colors ${
        isMastered ? "border-yellow-700/50" : "border-neutral-800"
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-neutral-100">{progress.skill.name}</h3>
            {isMastered && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-900/60 text-yellow-400 font-medium">
                Dominado
              </span>
            )}
          </div>
          {progress.skill.description && (
            <p className="text-sm text-neutral-500 mt-0.5">{progress.skill.description}</p>
          )}
        </div>
        <LevelBadge level={progress.level} />
      </div>

      {/* Progress bar */}
      <div className="mb-1 flex justify-between text-xs text-neutral-500">
        <span>Progreso</span>
        <span className={isMastered ? "text-yellow-400 font-medium" : ""}>
          {progress.percentage}%
        </span>
      </div>
      <div className="h-2 bg-neutral-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isMastered ? "bg-yellow-500" : "bg-orange-500"
          }`}
          style={{ width: `${progress.percentage}%` }}
        />
      </div>

      {/* Stats row */}
      <div className="mt-2 flex items-center justify-between text-xs text-neutral-500">
        <span>{totalSessions} sesiones totales</span>
        {!isMastered && sessionsToNext > 0 && (
          <span>
            ~{Math.ceil(sessionsToNext)} sesiones para{" "}
            {progress.level === "ADVANCED" ? "EXPERT" : progress.level === "INTERMEDIATE" ? "ADVANCED" : "INTERMEDIATE"}
          </span>
        )}
        {totalSubs > 0 && (
          <span className={checkedSubs === totalSubs ? "text-yellow-400" : ""}>
            {checkedSubs}/{totalSubs} técnicas
          </span>
        )}
      </div>

      {/* Sub-skills with session counts */}
      {totalSubs > 0 && (
        <SubSkillChecklist
          subSkills={progress.skill.subSkills!}
          checked={progress.completedSubSkills}
          sessionCounts={progress.subSkillSessionCounts}
          martialArtId={martialArtId}
        />
      )}
    </div>
  );
}
