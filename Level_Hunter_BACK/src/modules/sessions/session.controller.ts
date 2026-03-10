import type { Response, NextFunction } from "express";
import { z } from "zod";
import type { AuthRequest } from "../../middleware/auth.middleware.js";
import * as sessionService from "./session.service.js";

const bulkCreateSchema = z.object({
  martialArtId: z.string().min(1),
  dateFrom: z.string().date(),
  dateTo: z.string().date(),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1),
  durationMin: z.number().int().positive(),
  notes: z.string().optional(),
  subSkillIds: z.array(z.string()).optional().default([]),
});

const createSchema = z.object({
  martialArtId: z.string().min(1),
  durationMin: z.number().int().positive(),
  notes: z.string().optional(),
  date: z.string().datetime().optional(),
  subSkillIds: z.array(z.string()).optional().default([]),
});

const updateSchema = z.object({
  durationMin: z.number().int().positive().optional(),
  notes: z.string().optional(),
  date: z.string().datetime().optional(),
  subSkillIds: z.array(z.string()).optional(),
});

export async function getSessions(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const martialArtId = req.query["martialArtId"] as string | undefined;
    const sessions = await sessionService.getSessions(req.userId!, martialArtId);
    res.json(sessions);
  } catch (err) {
    next(err);
  }
}

export async function getSessionById(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const session = await sessionService.getSessionById(
      req.userId!,
      req.params["id"] as string
    );
    res.json(session);
  } catch (err) {
    next(err);
  }
}

export async function createSession(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { martialArtId, durationMin, notes, date, subSkillIds } = createSchema.parse(
      req.body
    );
    const session = await sessionService.createSession(
      req.userId!,
      martialArtId,
      durationMin,
      notes,
      date ? new Date(date) : undefined,
      subSkillIds
    );
    res.status(201).json(session);
  } catch (err) {
    next(err);
  }
}

export async function updateSession(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { date, subSkillIds, ...rest } = updateSchema.parse(req.body);
    const session = await sessionService.updateSession(
      req.userId!,
      req.params["id"] as string,
      { ...rest, ...(date && { date: new Date(date) }), subSkillIds }
    );
    res.json(session);
  } catch (err) {
    next(err);
  }
}

export async function bulkCreateSessions(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { martialArtId, dateFrom, dateTo, daysOfWeek, durationMin, notes, subSkillIds } =
      bulkCreateSchema.parse(req.body);
    const result = await sessionService.bulkCreateSessions(
      req.userId!,
      martialArtId,
      new Date(dateFrom + "T12:00:00.000Z"),
      new Date(dateTo + "T12:00:00.000Z"),
      daysOfWeek,
      durationMin,
      notes,
      subSkillIds
    );
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function deleteSession(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await sessionService.deleteSession(req.userId!, req.params["id"] as string);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
