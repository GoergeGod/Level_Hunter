export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface MartialArt {
  id: string;
  name: string;
  description: string | null;
  isPreset: boolean;
  createdAt: string;
}

export interface Skill {
  id: string;
  name: string;
  description: string | null;
  martialArtId: string;
  createdAt: string;
  subSkills?: SubSkill[];
}

export interface SubSkill {
  id: string;
  name: string;
  skillId: string;
  createdAt: string;
}

export type SkillLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT";

export interface UserSkillProgress {
  skill: Skill & { subSkills: SubSkill[] };
  level: SkillLevel;
  percentage: number;
  completedSubSkills: string[]; // subSkill IDs (practiced at least once or manually checked)
  subSkillSessionCounts: Record<string, number>; // subSkillId -> total sessions practiced
}

export interface UserMartialArt {
  id: string;
  userId: string;
  martialArtId: string;
  createdAt: string;
  martialArt: MartialArt;
}

export interface MartialArtProgress {
  martialArt: MartialArt;
  skills: UserSkillProgress[];
}

export interface Session {
  id: string;
  userMartialArtId: string;
  durationMin: number;
  notes: string | null;
  date: string;
  createdAt: string;
  userMartialArt: {
    martialArtId: string;
    martialArt: MartialArt;
  };
  practicedSubSkills?: {
    subSkillId: string;
    subSkill: SubSkill & { skill: Skill };
  }[];
}

export interface CalendarDay {
  date: string;
  count: number;
  level: number;
}
