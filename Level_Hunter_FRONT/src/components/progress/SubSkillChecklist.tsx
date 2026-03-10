import type { SubSkill } from "../../types/api";

const TARGET_SESSIONS = 100;

interface Props {
  subSkills: SubSkill[];
  checked: string[];
  sessionCounts: Record<string, number>;
  martialArtId: string;
}

export function SubSkillChecklist({ subSkills, checked, sessionCounts }: Props) {

  if (subSkills.length === 0) return null;

  return (
    <ul className="mt-3 space-y-2">
      {subSkills.map((ss) => {
        const isChecked = checked.includes(ss.id);
        const sessions = sessionCounts[ss.id] ?? 0;
        const pct = Math.min((sessions / TARGET_SESSIONS) * 100, 100);

        return (
          <li key={ss.id} className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center ${
                    isChecked
                      ? "bg-orange-500 border-orange-500"
                      : "border-neutral-600 bg-neutral-800"
                  }`}
                >
                  {isChecked && (
                    <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 10 10" fill="none">
                      <path
                        d="M1.5 5l2.5 2.5 4.5-4.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>
                <span
                  className={`text-sm truncate ${
                    isChecked ? "text-neutral-400" : "text-neutral-300"
                  }`}
                >
                  {ss.name}
                </span>
              </div>
              <span className="text-xs text-neutral-500 flex-shrink-0">
                {sessions}/{TARGET_SESSIONS}
              </span>
            </div>
            <div className="h-1 bg-neutral-800 rounded-full overflow-hidden ml-6">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  pct >= 100 ? "bg-yellow-500" : pct >= 60 ? "bg-orange-400" : pct >= 10 ? "bg-orange-600" : "bg-neutral-700"
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
