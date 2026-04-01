import api from "./api";
import { User } from "@/types";

export async function login(email: string, password: string): Promise<User> {
  const { data } = await api.post("/auth/login", { email, password });
  localStorage.setItem("worknest_token", data.token);
  return data.user;
}

export async function logout(): Promise<void> {
  await api.post("/auth/logout").catch(() => {});
  localStorage.removeItem("worknest_token");
}

export async function getMe(): Promise<User> {
  const { data } = await api.get("/auth/me");
  return data;
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("worknest_token");
}

export function isAuthenticated(): boolean {
  return !!getToken();
}
