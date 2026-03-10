import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import type { AuthRequest } from "../../middleware/auth.middleware.js";
import * as skillService from "./skill.service.js";

const createSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
});

export async function getSkillsByArt(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const skills = await skillService.getSkillsByMartialArt(req.params["id"] as string);
    res.json(skills);
  } catch (err) {
    next(err);
  }
}

export async function createSkill(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { name, description } = createSchema.parse(req.body);
    const skill = await skillService.createSkill(
      req.params["id"] as string,
      name,
      description,
      req.userId!
    );
    res.status(201).json(skill);
  } catch (err) {
    next(err);
  }
}

export async function getSubSkills(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const subSkills = await skillService.getSubSkillsBySkill(req.params["id"] as string);
    res.json(subSkills);
  } catch (err) {
    next(err);
  }
}

export async function createSubSkill(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { name, description } = createSchema.parse(req.body);
    const subSkill = await skillService.createSubSkill(
      req.params["id"] as string,
      name,
      description,
      req.userId!
    );
    res.status(201).json(subSkill);
  } catch (err) {
    next(err);
  }
}
