import { apiClient } from "./client";
import type { MartialArt } from "../types/api";

export const getAllMartialArts = () =>
  apiClient.get<MartialArt[]>("/martial-arts").then((r) => r.data);

export const getMartialArtById = (id: string) =>
  apiClient.get<MartialArt>(`/martial-arts/${id}`).then((r) => r.data);

export const createMartialArt = (data: { name: string; description?: string }) =>
  apiClient.post<MartialArt>("/martial-arts", data).then((r) => r.data);
