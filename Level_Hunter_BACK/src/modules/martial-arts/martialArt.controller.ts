import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import type { AuthRequest } from "../../middleware/auth.middleware.js";
import * as martialArtService from "./martialArt.service.js";

const createSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
});

export async function getAll(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = (req as AuthRequest).userId;
    const arts = await martialArtService.getAllMartialArts(userId);
    res.json(arts);
  } catch (err) {
    next(err);
  }
}

export async function getById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const art = await martialArtService.getMartialArtById(req.params["id"] as string);
    if (!art) {
      res.status(404).json({ error: "Martial art not found" });
      return;
    }
    res.json(art);
  } catch (err) {
    next(err);
  }
}

export async function create(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { name, description } = createSchema.parse(req.body);
    const art = await martialArtService.createMartialArt(
      name,
      description,
      req.userId!
    );
    res.status(201).json(art);
  } catch (err) {
    next(err);
  }
}
