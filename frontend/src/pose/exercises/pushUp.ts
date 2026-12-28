import { progressBetween } from "../repCounter";
import { LOW_LAPTOP, type RepExercise } from "./exercise";

export const pushUp: RepExercise = {
  kind: "reps",
  id: "push_up",
  view: "side",
  setup:
    LOW_LAPTOP +
    "Get into a high plank, side on to the camera, with your hands under your shoulders.",
  howTo: "Bend your elbows and lower your chest towards the floor, then push back up.",
  needsArms: true,
  isStart: (m) => m.lean >= 50 && m.near.elbow >= 140,
  isInPosition: (m) => m.lean >= 45,
  counters: "one",
  progress: (m) => [progressBetween(m.near.elbow, 155, 95)],
  halfReps: [
    { code: "go_lower", text: "Go lower. Bring your chest closer to the floor.", parts: ["arm"] },
  ],
  mistakes: [
    {
      code: "hips_up",
      text: "Lift your hips. Keep your body in a straight line.",
      parts: ["trunk"],
      isWrong: (m) => m.near.hipOffset < -0.1,
    },
    {
      code: "hips_down",
      text: "Lower your hips. Keep your body in a straight line.",
      parts: ["trunk"],
      isWrong: (m) => m.near.hipOffset > 0.12,
    },
  ],
};
