import { sendJson } from "./client";

export interface Feedback {
  source: "ai" | "template";
  summary: string;
  tips: string[];
}

export const getFeedback = (sessionId: string) =>
  sendJson<Feedback>("instructor", "POST", "/feedback", { session_id: sessionId });
