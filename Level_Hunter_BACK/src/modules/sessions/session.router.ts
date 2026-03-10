import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import * as ctrl from "./session.controller.js";

export const sessionRouter = Router();

sessionRouter.use(authMiddleware);

sessionRouter.get("/me/sessions", ctrl.getSessions);
sessionRouter.post("/me/sessions", ctrl.createSession);
sessionRouter.post("/me/sessions/bulk", ctrl.bulkCreateSessions);
sessionRouter.get("/me/sessions/:id", ctrl.getSessionById);
sessionRouter.patch("/me/sessions/:id", ctrl.updateSession);
sessionRouter.delete("/me/sessions/:id", ctrl.deleteSession);
