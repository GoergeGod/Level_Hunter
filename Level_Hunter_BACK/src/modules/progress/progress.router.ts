import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import * as ctrl from "./progress.controller.js";

export const progressRouter = Router();

progressRouter.use(authMiddleware);

progressRouter.get("/me/martial-arts", ctrl.getUserMartialArts);
progressRouter.post("/me/martial-arts/:martialArtId", ctrl.startMartialArt);
progressRouter.get(
  "/me/martial-arts/:martialArtId/progress",
  ctrl.getMartialArtProgress
);
progressRouter.put("/me/skills/:skillId/progress", ctrl.updateSkillProgress);
progressRouter.post("/me/sub-skills/:subSkillId/check", ctrl.checkSubSkill);
progressRouter.delete("/me/sub-skills/:subSkillId/check", ctrl.uncheckSubSkill);
