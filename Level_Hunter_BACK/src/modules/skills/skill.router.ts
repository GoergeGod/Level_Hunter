import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import * as ctrl from "./skill.controller.js";

// Routes mounted under /martial-arts/:id/skills
export const skillRouter = Router({ mergeParams: true });
skillRouter.get("/", ctrl.getSkillsByArt);
skillRouter.post("/", authMiddleware, ctrl.createSkill);

// Routes mounted under /skills/:id
export const subSkillRouter = Router({ mergeParams: true });
subSkillRouter.get("/sub-skills", ctrl.getSubSkills);
subSkillRouter.post("/sub-skills", authMiddleware, ctrl.createSubSkill);
