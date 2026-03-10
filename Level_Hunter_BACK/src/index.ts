import "./config/env.js";
import express from "express";
import cors from "cors";
import { authRouter } from "./modules/auth/auth.router.js";
import { martialArtRouter } from "./modules/martial-arts/martialArt.router.js";
import { skillRouter, subSkillRouter } from "./modules/skills/skill.router.js";
import { progressRouter } from "./modules/progress/progress.router.js";
import { sessionRouter } from "./modules/sessions/session.router.js";
import { errorMiddleware } from "./middleware/error.middleware.js";

const app = express();
const PORT = process.env["PORT"] ?? 3000;

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRouter);
app.use("/martial-arts", martialArtRouter);
app.use("/martial-arts/:id/skills", skillRouter);
app.use("/skills/:id", subSkillRouter);
app.use("/", progressRouter);
app.use("/", sessionRouter);

app.use(errorMiddleware);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
