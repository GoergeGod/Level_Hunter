import { prisma } from "../../config/prisma.js";

export async function getAllMartialArts(userId?: string) {
  return prisma.martialArt.findMany({
    where: {
      OR: [{ isPreset: true }, ...(userId ? [{ createdById: userId }] : [])],
    },
    include: { _count: { select: { skills: true } } },
    orderBy: { name: "asc" },
  });
}

export async function getMartialArtById(id: string) {
  return prisma.martialArt.findUnique({
    where: { id },
    include: {
      skills: {
        include: { _count: { select: { subSkills: true } } },
      },
    },
  });
}

export async function createMartialArt(
  name: string,
  description: string | undefined,
  userId: string
) {
  return prisma.martialArt.create({
    data: { name, description, isPreset: false, createdById: userId },
  });
}
