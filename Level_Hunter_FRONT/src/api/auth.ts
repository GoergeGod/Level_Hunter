import { apiClient } from "./client";
import type { AuthResponse } from "../types/api";

export const register = (data: { name: string; email: string; password: string }) =>
  apiClient.post<AuthResponse>("/auth/register", data).then((r) => r.data);

export const login = (data: { email: string; password: string }) =>
  apiClient.post<AuthResponse>("/auth/login", data).then((r) => r.data);

export const forgotPassword = (email: string) =>
  apiClient.post<{ message: string }>("/auth/forgot-password", { email }).then((r) => r.data);

export const resetPassword = (token: string, password: string) =>
  apiClient.post<{ message: string }>("/auth/reset-password", { token, password }).then((r) => r.data);
