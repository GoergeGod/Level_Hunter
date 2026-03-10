import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import * as ctrl from "./martialArt.controller.js";

export const martialArtRouter = Router();

martialArtRouter.get("/", ctrl.getAll);
martialArtRouter.get("/:id", ctrl.getById);
martialArtRouter.post("/", authMiddleware, ctrl.create);
