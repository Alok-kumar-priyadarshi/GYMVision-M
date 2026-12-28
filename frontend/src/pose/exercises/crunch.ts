import { progressBetween } from "../repCounter";
import { LOW_LAPTOP, type RepExercise } from "./exercise";

export const crunch: RepExercise = {
  kind: "reps",
  id: "crunch",
  view: "side",
  setup: LOW_LAPTOP + "Lie on your back, side on to the camera, with your knees bent.",
  howTo: "Lift your shoulders off the floor towards your knees, then lower slowly.",
  isStart: (m) => m.lean >= 75,
  counters: "one",
  progress: (m) => [
    progressBetween(m.near.headLift, 0.05, 0.15),
    progressBetween(m.near.shoulderLift, 0.02, 0.05),
  ],
  halfReps: [
    { code: "lift_higher", text: "Lift your shoulders higher off the floor.", parts: ["trunk"] },
    { code: "lift_higher", text: "Lift your shoulders higher off the floor.", parts: ["trunk"] },
  ],
  mistakes: [
    {
      code: "not_so_high",
      text: "Not so high. Keep your lower back on the floor.",
      parts: ["trunk"],
      isWrong: (m) => m.trunkRise > 45,
    },
    {
      code: "bend_knees",
      text: "Bend your {side} knee.",
      parts: ["leg"],
      side: "each",
      isWrong: (m, side) => m[side].knee > 120,
    },
  ],
};
