import { prisma } from "../../config/prisma.js";

export async function getSessions(userId: string, martialArtId?: string) {
  return prisma.trainingSession.findMany({
    where: {
      userMartialArt: {
        userId,
        ...(martialArtId && { martialArtId }),
      },
    },
    include: {
      userMartialArt: { include: { martialArt: true } },
      practicedSubSkills: { include: { subSkill: { include: { skill: true } } } },
    },
    orderBy: { date: "desc" },
  });
}

export async function getSessionById(userId: string, sessionId: string) {
  const session = await prisma.trainingSession.findUnique({
    where: { id: sessionId },
    include: {
      userMartialArt: { include: { martialArt: true } },
      practicedSubSkills: { include: { subSkill: { include: { skill: true } } } },
    },
  });

  if (!session || session.userMartialArt.userId !== userId) {
    throw new Error("Session not found");
  }

  return session;
}

export async function createSession(
  userId: string,
  martialArtId: string,
  durationMin: number,
  notes?: string,
  date?: Date,
  subSkillIds: string[] = []
) {
  const userArt = await prisma.userMartialArt.findUnique({
    where: { userId_martialArtId: { userId, martialArtId } },
  });
  if (!userArt) throw new Error("You are not practicing this martial art");

  const session = await prisma.trainingSession.create({
    data: {
      userMartialArtId: userArt.id,
      durationMin,
      notes,
      date: date ?? new Date(),
      ...(subSkillIds.length > 0 && {
        practicedSubSkills: {
          create: subSkillIds.map((subSkillId) => ({ subSkillId })),
        },
      }),
    },
    include: {
      userMartialArt: { include: { martialArt: true } },
      practicedSubSkills: { include: { subSkill: { include: { skill: true } } } },
    },
  });

  // Mark subSkills as practiced at least once (upsert UserSubSkillCheck for each)
  if (subSkillIds.length > 0) {
    const subSkills = await prisma.subSkill.findMany({
      where: { id: { in: subSkillIds } },
    });

    const bySkill = new Map<string, string[]>();
    for (const ss of subSkills) {
      if (!bySkill.has(ss.skillId)) bySkill.set(ss.skillId, []);
      bySkill.get(ss.skillId)!.push(ss.id);
    }

    for (const [skillId, ssIds] of bySkill) {
      const progress = await prisma.userSkillProgress.upsert({
        where: {
          userMartialArtId_skillId: { userMartialArtId: userArt.id, skillId },
        },
        update: {},
        create: { userMartialArtId: userArt.id, skillId },
      });

      await prisma.userSubSkillCheck.createMany({
        data: ssIds.map((subSkillId) => ({
          userSkillProgressId: progress.id,
          subSkillId,
        })),
        skipDuplicates: true,
      });
    }
  }

  return session;
}

export async function updateSession(
  userId: string,
  sessionId: string,
  data: { durationMin?: number; notes?: string; date?: Date; subSkillIds?: string[] }
) {
  const session = await prisma.trainingSession.findUnique({
    where: { id: sessionId },
    include: { userMartialArt: true },
  });

  if (!session || session.userMartialArt.userId !== userId) {
    throw new Error("Session not found");
  }

  const { subSkillIds, ...scalarData } = data;

  const updated = await prisma.trainingSession.update({
    where: { id: sessionId },
    data: scalarData,
    include: {
      userMartialArt: { include: { martialArt: true } },
      practicedSubSkills: { include: { subSkill: { include: { skill: true } } } },
    },
  });

  // If subSkillIds is provided, replace the practiced subSkills
  if (subSkillIds !== undefined) {
    await prisma.sessionSubSkillPractice.deleteMany({ where: { sessionId } });

    if (subSkillIds.length > 0) {
      await prisma.sessionSubSkillPractice.createMany({
        data: subSkillIds.map((subSkillId) => ({ sessionId, subSkillId })),
        skipDuplicates: true,
      });

      // Ensure UserSubSkillCheck exists for each newly practiced subSkill
      const subSkills = await prisma.subSkill.findMany({
        where: { id: { in: subSkillIds } },
      });
      const bySkill = new Map<string, string[]>();
      for (const ss of subSkills) {
        if (!bySkill.has(ss.skillId)) bySkill.set(ss.skillId, []);
        bySkill.get(ss.skillId)!.push(ss.id);
      }
      for (const [skillId, ssIds] of bySkill) {
        const progress = await prisma.userSkillProgress.upsert({
          where: {
            userMartialArtId_skillId: {
              userMartialArtId: session.userMartialArtId,
              skillId,
            },
          },
          update: {},
          create: { userMartialArtId: session.userMartialArtId, skillId },
        });
        await prisma.userSubSkillCheck.createMany({
          data: ssIds.map((subSkillId) => ({
            userSkillProgressId: progress.id,
            subSkillId,
          })),
          skipDuplicates: true,
        });
      }
    }
  }

  return updated;
}

export async function bulkCreateSessions(
  userId: string,
  martialArtId: string,
  dateFrom: Date,
  dateTo: Date,
  daysOfWeek: number[], // 0=Sun … 6=Sat
  durationMin: number,
  notes?: string,
  subSkillIds: string[] = []
) {
  const userArt = await prisma.userMartialArt.findUnique({
    where: { userId_martialArtId: { userId, martialArtId } },
  });
  if (!userArt) throw new Error("You are not practicing this martial art");

  // Generate all matching dates in range
  const dates: Date[] = [];
  const cur = new Date(dateFrom);
  cur.setUTCHours(12, 0, 0, 0);
  const end = new Date(dateTo);
  end.setUTCHours(12, 0, 0, 0);

  while (cur <= end) {
    if (daysOfWeek.includes(cur.getUTCDay())) {
      dates.push(new Date(cur));
    }
    cur.setUTCDate(cur.getUTCDate() + 1);
  }

  if (dates.length === 0) return { count: 0 };

  // Create all sessions and get their IDs back (Prisma 5.14+)
  const created = await (prisma.trainingSession as any).createManyAndReturn({
    data: dates.map((date) => ({
      userMartialArtId: userArt.id,
      durationMin,
      notes,
      date,
    })),
    select: { id: true },
  }) as { id: string }[];

  if (subSkillIds.length > 0) {
    // Link subSkills to every created session
    await prisma.sessionSubSkillPractice.createMany({
      data: created.flatMap((s) =>
        subSkillIds.map((subSkillId) => ({ sessionId: s.id, subSkillId }))
      ),
      skipDuplicates: true,
    });

    // Upsert UserSubSkillCheck once per subSkill
    const subSkills = await prisma.subSkill.findMany({
      where: { id: { in: subSkillIds } },
    });
    const bySkill = new Map<string, string[]>();
    for (const ss of subSkills) {
      if (!bySkill.has(ss.skillId)) bySkill.set(ss.skillId, []);
      bySkill.get(ss.skillId)!.push(ss.id);
    }
    for (const [skillId, ssIds] of bySkill) {
      const progress = await prisma.userSkillProgress.upsert({
        where: { userMartialArtId_skillId: { userMartialArtId: userArt.id, skillId } },
        update: {},
        create: { userMartialArtId: userArt.id, skillId },
      });
      await prisma.userSubSkillCheck.createMany({
        data: ssIds.map((subSkillId) => ({ userSkillProgressId: progress.id, subSkillId })),
        skipDuplicates: true,
      });
    }
  }

  return { count: created.length };
}

export async function deleteSession(userId: string, sessionId: string) {
  const session = await prisma.trainingSession.findUnique({
    where: { id: sessionId },
    include: { userMartialArt: true },
  });

  if (!session || session.userMartialArt.userId !== userId) {
    throw new Error("Session not found");
  }

  await prisma.trainingSession.delete({ where: { id: sessionId } });
}
