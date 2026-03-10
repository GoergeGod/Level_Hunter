import type { Response, NextFunction } from "express";
import { z } from "zod";
import type { AuthRequest } from "../../middleware/auth.middleware.js";
import * as progressService from "./progress.service.js";

const updateProgressSchema = z.object({
  level: z
    .enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"])
    .optional(),
  percentage: z.number().int().min(0).max(100).optional(),
});

export async function getUserMartialArts(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const arts = await progressService.getUserMartialArts(req.userId!);
    res.json(arts);
  } catch (err) {
    next(err);
  }
}

export async function startMartialArt(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await progressService.startMartialArt(
      req.userId!,
      req.params["martialArtId"] as string
    );
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getMartialArtProgress(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const progress = await progressService.getMartialArtProgress(
      req.userId!,
      req.params["martialArtId"] as string
    );
    res.json(progress);
  } catch (err) {
    next(err);
  }
}

export async function updateSkillProgress(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { level, percentage } = updateProgressSchema.parse(req.body);
    const result = await progressService.updateSkillProgress(
      req.userId!,
      req.params["skillId"] as string,
      level,
      percentage
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function checkSubSkill(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await progressService.checkSubSkill(
      req.userId!,
      req.params["subSkillId"] as string
    );
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function uncheckSubSkill(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await progressService.uncheckSubSkill(
      req.userId!,
      req.params["subSkillId"] as string
    );
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
