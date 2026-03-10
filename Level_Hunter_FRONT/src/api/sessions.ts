import { apiClient } from "./client";
import type { Session } from "../types/api";

export const getSessions = () =>
  apiClient.get<Session[]>("/me/sessions").then((r) => r.data);

export const createSession = (data: {
  martialArtId: string;
  durationMin: number;
  notes?: string;
  date: string;
  subSkillIds?: string[];
}) => apiClient.post<Session>("/me/sessions", data).then((r) => r.data);

export const updateSession = (
  id: string,
  data: { durationMin?: number; notes?: string; date?: string; subSkillIds?: string[] }
) => apiClient.patch<Session>(`/me/sessions/${id}`, data).then((r) => r.data);

export const deleteSession = (id: string) =>
  apiClient.delete(`/me/sessions/${id}`);

export const bulkCreateSessions = (data: {
  martialArtId: string;
  dateFrom: string;
  dateTo: string;
  daysOfWeek: number[];
  durationMin: number;
  notes?: string;
  subSkillIds?: string[];
}) => apiClient.post<{ count: number }>("/me/sessions/bulk", data).then((r) => r.data);
