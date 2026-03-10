import { apiClient } from "./client";
import type { Skill, SubSkill } from "../types/api";

export const getSkills = (martialArtId: string) =>
  apiClient.get<Skill[]>(`/martial-arts/${martialArtId}/skills`).then((r) => r.data);

export const createSkill = (martialArtId: string, data: { name: string; description?: string }) =>
  apiClient.post<Skill>(`/martial-arts/${martialArtId}/skills`, data).then((r) => r.data);

export const getSubSkills = (skillId: string) =>
  apiClient.get<SubSkill[]>(`/skills/${skillId}/sub-skills`).then((r) => r.data);

export const createSubSkill = (skillId: string, data: { name: string }) =>
  apiClient.post<SubSkill>(`/skills/${skillId}/sub-skills`, data).then((r) => r.data);
