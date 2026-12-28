import { useState } from "react";
import { useLocation, useNavigate } from "react-router";

import { errorText } from "../api/client";
import type { SessionInput } from "../api/workout";
import { getUnsavedWorkout, saveWorkout } from "../workout/unsavedWorkout";
import { ErrorBox } from "./ErrorBox";

/** Tells the user if the last workout is not saved, and why. */
export function UnsavedWorkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [session] = useState(getUnsavedWorkout);
  const [error, setError] = useState("Your last workout is not saved yet.");

  const isEmpty = (location.state as { isEmpty?: boolean } | null)?.isEmpty ?? false;
  if (isEmpty) {
    return <ErrorBox text="Nothing was saved, because no full rep or second was counted." />;
  }
  if (!session) return null;

  async function tryAgain(workout: SessionInput) {
    try {
      await saveWorkout(workout);
      await navigate(`/workouts/${workout.id}`);
    } catch (problem) {
      setError(`Your last workout is not saved yet. ${errorText(problem)}`);
    }
  }
  return <ErrorBox text={error} onRetry={() => void tryAgain(session)} />;
}
