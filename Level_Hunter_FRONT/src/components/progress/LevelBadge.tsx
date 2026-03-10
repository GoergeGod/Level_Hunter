import type { SkillLevel } from "../../types/api";

const config: Record<SkillLevel, { label: string; className: string }> = {
  BEGINNER: { label: "Principiante", className: "bg-neutral-700 text-neutral-300" },
  INTERMEDIATE: { label: "Intermedio", className: "bg-blue-900 text-blue-300" },
  ADVANCED: { label: "Avanzado", className: "bg-orange-900 text-orange-300" },
  EXPERT: { label: "Experto", className: "bg-yellow-900 text-yellow-300" },
};

export function LevelBadge({ level }: { level: SkillLevel }) {
  const { label, className } = config[level];
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${className}`}>
      {label}
    </span>
  );
}
