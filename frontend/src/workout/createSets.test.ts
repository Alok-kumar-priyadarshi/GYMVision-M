import { expect, test } from "vitest";

import { EXERCISES } from "../pose/exercises";
import { setsOfExercise, setsOfPlan } from "./createSets";

test("every exercise can be done alone", () => {
  expect(EXERCISES.size).toBe(30);
  for (const [id, exercise] of EXERCISES) {
    const sets = setsOfExercise(id);
    expect(sets.map((s) => s.setNumber)).toEqual([1, 2, 3]);
    expect(sets[0].exercise).toBe(exercise);
    expect(sets[0].target).toBe(exercise.kind === "hold" ? 20 : 10);
  }
});

test("an unknown exercise is an error", () => {
  expect(() => setsOfExercise("unknown")).toThrow("does not exist");
});

test("a plan gives the sets of its next day", () => {
  const item = (exercise_id: string) => ({ exercise_id, sets: 2, target: 12, rest_seconds: 30 });
  const days = [
    { day: 1, items: [item("squat")] },
    { day: 2, items: [item("plank"), item("crunch")] },
  ];
  const sets = setsOfPlan({ id: "", created_at: "", next_day: 2, days });
  expect(sets.map((s) => `${s.exercise.id} ${s.setNumber}`)).toEqual([
    "plank 1",
    "plank 2",
    "crunch 1",
    "crunch 2",
  ]);
  expect(sets[0]).toMatchObject({ target: 12, restSeconds: 30 });
});
