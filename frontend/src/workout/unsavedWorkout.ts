import { getUser } from "../api/login";
import { saveSession, type SessionInput } from "../api/workout";

const KEY = "gymvision.unsaved";

/** Keeps the result in the browser until the server has it. */
export async function saveWorkout(session: SessionInput): Promise<void> {
  localStorage.setItem(KEY, JSON.stringify({ userId: getUser()?.id, session }));
  await saveSession(session);
  forgetUnsavedWorkout();
}

export function getUnsavedWorkout(): SessionInput | null {
  const text = localStorage.getItem(KEY);
  if (!text) return null;
  const { userId, session } = JSON.parse(text) as { userId: string; session: SessionInput };
  // Another person may have used this laptop.
  return userId === getUser()?.id ? session : null;
}

export function forgetUnsavedWorkout(): void {
  localStorage.removeItem(KEY);
}
