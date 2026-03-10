import { apiClient } from "./client";
import type { UserMartialArt, MartialArtProgress, SkillLevel } from "../types/api";

export const getUserMartialArts = () =>
  apiClient.get<UserMartialArt[]>("/me/martial-arts").then((r) => r.data);

export const startMartialArt = (martialArtId: string) =>
  apiClient.post<UserMartialArt>(`/me/martial-arts/${martialArtId}`).then((r) => r.data);

export const getMartialArtProgress = (martialArtId: string) =>
  apiClient.get<MartialArtProgress>(`/me/martial-arts/${martialArtId}/progress`).then((r) => r.data);

export const updateSkillProgress = (
  skillId: string,
  data: { level?: SkillLevel; percentage?: number }
) => apiClient.put(`/me/skills/${skillId}/progress`, data).then((r) => r.data);

export const checkSubSkill = (subSkillId: string) =>
  apiClient.post(`/me/sub-skills/${subSkillId}/check`).then((r) => r.data);

export const uncheckSubSkill = (subSkillId: string) =>
  apiClient.delete(`/me/sub-skills/${subSkillId}/check`).then((r) => r.data);
