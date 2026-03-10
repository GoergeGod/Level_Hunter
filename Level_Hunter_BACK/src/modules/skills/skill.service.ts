import { prisma } from "../../config/prisma.js";

export async function getSkillsByMartialArt(martialArtId: string) {
  return prisma.skill.findMany({
    where: { martialArtId },
    include: { subSkills: { orderBy: { name: "asc" } }, _count: { select: { subSkills: true } } },
    orderBy: { name: "asc" },
  });
}

export async function createSkill(
  martialArtId: string,
  name: string,
  description: string | undefined,
  userId: string
) {
  return prisma.skill.create({
    data: { martialArtId, name, description, isPreset: false, createdById: userId },
  });
}

export async function getSubSkillsBySkill(skillId: string) {
  return prisma.subSkill.findMany({
    where: { skillId },
    orderBy: { name: "asc" },
  });
}

export async function createSubSkill(
  skillId: string,
  name: string,
  description: string | undefined,
  userId: string
) {
  return prisma.subSkill.create({
    data: { skillId, name, description, isPreset: false, createdById: userId },
  });
}
