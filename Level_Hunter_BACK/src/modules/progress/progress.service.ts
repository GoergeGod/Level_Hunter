import type { SkillLevel } from "@prisma/client";
import { prisma } from "../../config/prisma.js";

// Sessions needed per subSkill to reach 100% mastery
const TARGET_SESSIONS = 100;

// Average sessions per subSkill thresholds for level progression
const LEVEL_THRESHOLDS = {
  INTERMEDIATE: 10,
  ADVANCED: 30,
  EXPERT: 60,
} as const;

function derivedLevel(avgSessions: number): SkillLevel {
  if (avgSessions >= LEVEL_THRESHOLDS.EXPERT) return "EXPERT";
  if (avgSessions >= LEVEL_THRESHOLDS.ADVANCED) return "ADVANCED";
  if (avgSessions >= LEVEL_THRESHOLDS.INTERMEDIATE) return "INTERMEDIATE";
  return "BEGINNER";
}

export async function getUserMartialArts(userId: string) {
  return prisma.userMartialArt.findMany({
    where: { userId },
    include: {
      martialArt: true,
      _count: { select: { sessions: true, skillProgress: true } },
    },
  });
}

export async function startMartialArt(userId: string, martialArtId: string) {
  const art = await prisma.martialArt.findUnique({ where: { id: martialArtId } });
  if (!art) throw new Error("Martial art not found");

  return prisma.userMartialArt.create({
    data: { userId, martialArtId },
    include: { martialArt: true },
  });
}

export async function getMartialArtProgress(
  userId: string,
  martialArtId: string
) {
  const userArt = await prisma.userMartialArt.findUnique({
    where: { userId_martialArtId: { userId, martialArtId } },
    include: {
      martialArt: true,
      skillProgress: {
        include: {
          subSkillChecks: true,
        },
      },
    },
  });

  if (!userArt) throw new Error("You are not practicing this martial art");

  const skills = await prisma.skill.findMany({
    where: { martialArtId },
    include: { subSkills: true },
  });

  // Count how many times each subSkill has been practiced in sessions
  const practiceCounts = await prisma.sessionSubSkillPractice.groupBy({
    by: ["subSkillId"],
    where: { session: { userMartialArtId: userArt.id } },
    _count: { subSkillId: true },
  });

  const countBySubSkill = new Map(
    practiceCounts.map((p) => [p.subSkillId, p._count.subSkillId])
  );

  // Build set of manually checked subSkills (from UserSubSkillCheck)
  const manuallyChecked = new Set(
    userArt.skillProgress.flatMap((p) => p.subSkillChecks.map((c) => c.subSkillId))
  );

  const fullProgress = skills.map((skill) => {
    const subSkills = skill.subSkills;

    // Session counts per subSkill
    const subSkillSessionCounts: Record<string, number> = {};
    for (const ss of subSkills) {
      subSkillSessionCounts[ss.id] = countBySubSkill.get(ss.id) ?? 0;
    }

    const counts = subSkills.map((ss) => subSkillSessionCounts[ss.id]);
    const avgSessions = subSkills.length > 0
      ? counts.reduce((a, b) => a + b, 0) / subSkills.length
      : 0;

    // Percentage: average contribution of each subSkill (capped at 100 sessions)
    const percentage =
      subSkills.length > 0
        ? Math.round(
            counts.reduce((sum, c) => sum + Math.min(c / TARGET_SESSIONS, 1), 0) /
              subSkills.length *
              100
          )
        : 0;

    const level = derivedLevel(avgSessions);

    // completedSubSkills: practiced at least once in a session OR manually checked
    const completedSubSkills = subSkills
      .filter((ss) => (subSkillSessionCounts[ss.id] ?? 0) > 0 || manuallyChecked.has(ss.id))
      .map((ss) => ss.id);

    return {
      skill,
      level,
      percentage,
      completedSubSkills,
      subSkillSessionCounts,
    };
  });

  return {
    martialArt: userArt.martialArt,
    skills: fullProgress,
  };
}

export async function updateSkillProgress(
  userId: string,
  skillId: string,
  level?: SkillLevel,
  percentage?: number
) {
  const skill = await prisma.skill.findUnique({
    where: { id: skillId },
    include: { martialArt: true },
  });
  if (!skill) throw new Error("Skill not found");

  const userArt = await prisma.userMartialArt.findUnique({
    where: {
      userId_martialArtId: { userId, martialArtId: skill.martialArtId },
    },
  });
  if (!userArt) throw new Error("You are not practicing this martial art");

  return prisma.userSkillProgress.upsert({
    where: {
      userMartialArtId_skillId: {
        userMartialArtId: userArt.id,
        skillId,
      },
    },
    update: {
      ...(level !== undefined && { level }),
      ...(percentage !== undefined && { percentage }),
    },
    create: {
      userMartialArtId: userArt.id,
      skillId,
      level: level ?? "BEGINNER",
      percentage: percentage ?? 0,
    },
  });
}

export async function checkSubSkill(userId: string, subSkillId: string) {
  const subSkill = await prisma.subSkill.findUnique({
    where: { id: subSkillId },
    include: { skill: true },
  });
  if (!subSkill) throw new Error("Sub-skill not found");

  const userArt = await prisma.userMartialArt.findUnique({
    where: {
      userId_martialArtId: {
        userId,
        martialArtId: subSkill.skill.martialArtId,
      },
    },
  });
  if (!userArt) throw new Error("You are not practicing this martial art");

  const progress = await prisma.userSkillProgress.upsert({
    where: {
      userMartialArtId_skillId: {
        userMartialArtId: userArt.id,
        skillId: subSkill.skillId,
      },
    },
    update: {},
    create: {
      userMartialArtId: userArt.id,
      skillId: subSkill.skillId,
    },
  });

  return prisma.userSubSkillCheck.create({
    data: { userSkillProgressId: progress.id, subSkillId },
  });
}

export async function uncheckSubSkill(userId: string, subSkillId: string) {
  const subSkill = await prisma.subSkill.findUnique({
    where: { id: subSkillId },
    include: { skill: true },
  });
  if (!subSkill) throw new Error("Sub-skill not found");

  const userArt = await prisma.userMartialArt.findUnique({
    where: {
      userId_martialArtId: {
        userId,
        martialArtId: subSkill.skill.martialArtId,
      },
    },
  });
  if (!userArt) throw new Error("You are not practicing this martial art");

  const progress = await prisma.userSkillProgress.findUnique({
    where: {
      userMartialArtId_skillId: {
        userMartialArtId: userArt.id,
        skillId: subSkill.skillId,
      },
    },
  });
  if (!progress) throw new Error("No progress record found");

  return prisma.userSubSkillCheck.deleteMany({
    where: { userSkillProgressId: progress.id, subSkillId },
  });
}
