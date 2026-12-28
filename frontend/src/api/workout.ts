import { getJson, nullIfMissing, sendJson } from "./client";

export interface Exercise {
  id: string;
  name: string;
  category: string;
  /** From 1 (easy) to 3 (hard). */
  difficulty: number;
  tracking: "reps" | "hold";
  loaded_areas: string[];
}

export interface PlanItem {
  exercise_id: string;
  sets: number;
  target: number;
  rest_seconds: number;
}

export interface Plan {
  id: string;
  created_at: string;
  next_day: number;
  days: { day: number; items: PlanItem[] }[];
}

export interface SetData {
  exercise_id: string;
  set_number: number;
  target: number;
  completed: number;
  half_reps: number;
  form_score: number;
  corrections: string[];
}

export interface SessionInput {
  id: string;
  /** Both are null if the user did a single exercise and not the plan. */
  plan_id: string | null;
  day: number | null;
  started_at: string;
  ended_at: string;
  sets: SetData[];
}

export interface Session extends SessionInput {
  form_score: number;
}

export type SessionSummary = Pick<Session, "id" | "started_at" | "ended_at" | "form_score">;

export const getExercises = () => getJson<Exercise[]>("workout", "/exercises");
export const createPlan = () => sendJson<Plan>("workout", "POST", "/plans");
export const getPlan = () => nullIfMissing(getJson<Plan>("workout", "/plans/current"));
export const saveSession = (session: SessionInput) =>
  sendJson<Session>("workout", "POST", "/sessions", session);
export const getSession = (id: string) => getJson<Session>("workout", `/sessions/${id}`);
export const getSessions = (limit: number, offset: number) =>
  getJson<SessionSummary[]>("workout", `/sessions?limit=${limit}&offset=${offset}`);
