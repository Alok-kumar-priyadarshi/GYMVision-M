import { send, sendJson } from "./client";
import type { Login } from "./login";

export const register = (email: string, password: string) =>
  sendJson<Login>("auth", "POST", "/auth/register", { email, password });

export const logIn = (email: string, password: string) =>
  sendJson<Login>("auth", "POST", "/auth/login", { email, password });

export const deleteAccount = (password: string) =>
  send("auth", "POST", "/auth/delete-account", { password });
