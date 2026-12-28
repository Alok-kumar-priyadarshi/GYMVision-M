import { progressBetween } from "../repCounter";
import { LOW_LAPTOP, type RepExercise } from "./exercise";

export const pikePushUp: RepExercise = {
  kind: "reps",
  id: "pike_push_up",
  view: "side",
  setup: LOW_LAPTOP + "Make an upside down V shape, side on to the camera, with your hips high.",
  howTo: "Bend your elbows and lower your head towards the floor, then push back up.",
  needsArms: true,
  isStart: (m) => m.trunkRise < 0 && m.near.elbow >= 140,
  isInPosition: (m) => m.trunkRise < 10,
  counters: "one",
  progress: (m) => [progressBetween(m.near.elbow, 150, 100)],
  halfReps: [
    { code: "go_lower", text: "Go lower. Bring your head closer to the floor.", parts: ["arm"] },
  ],
  mistakes: [
    {
      code: "hips_higher",
      text: "Lift your hips higher.",
      parts: ["trunk"],
      isWrong: (m) => m.near.hip > 120,
    },
    {
      code: "straighten_legs",
      text: "Straighten your {side} leg.",
      parts: ["leg"],
      side: "each",
      isWrong: (m, side) => m[side].knee < 150,
    },
  ],
};
