import type { Plan } from "../api/workout";
import { EXERCISES } from "../pose/exercises";
import type { WorkoutSet } from "./workoutRunner";

/** A single exercise has no plan, so everybody gets the same easy numbers. */
export const SINGLE_EXERCISE = { sets: 3, reps: 10, holdSeconds: 20, restSeconds: 45 };

/** The sets of the next day in the plan. */
export function setsOfPlan(plan: Plan): WorkoutSet[] {
  const today = plan.days.find((d) => d.day === plan.next_day)!;
  return today.items.flatMap((item) =>
    createSets(item.exercise_id, item.sets, item.target, item.rest_seconds),
  );
}

/** The sets for one exercise, chosen on the exercises page. */
export function setsOfExercise(id: string): WorkoutSet[] {
  const { sets, reps, holdSeconds, restSeconds } = SINGLE_EXERCISE;
  const isHold = EXERCISES.get(id)?.kind === "hold";
  return createSets(id, sets, isHold ? holdSeconds : reps, restSeconds);
}

function createSets(id: string, sets: number, target: number, restSeconds: number): WorkoutSet[] {
  const exercise = EXERCISES.get(id);
  if (!exercise) throw new Error("This exercise does not exist.");
  return Array.from({ length: sets }, (_, i) => ({
    exercise,
    setNumber: i + 1,
    target,
    restSeconds,
  }));
}
