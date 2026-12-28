import { progressBetween } from "../repCounter";
import { isStanding, type RepExercise } from "./exercise";

export const sumoSquat: RepExercise = {
  kind: "reps",
  id: "sumo_squat",
  view: "front",
  setup: "Face the camera with your feet wide apart and your toes pointing outwards.",
  howTo: "Bend your knees out to the sides and lower your hips, then press back up.",
  isStart: isStanding,
  counters: "one",
  progress: (m) => [progressBetween(m.thighDrop, 0.9, 0.45)],
  halfReps: [{ code: "go_lower", text: "Go lower. Bend your knees more.", parts: ["leg"] }],
  mistakes: [
    {
      code: "knee_out",
      text: "Push your {side} knee outwards, over your toes.",
      parts: ["leg"],
      side: "each",
      isWrong: (m, side) => m[side].kneeInsideAnkle > 0.15,
    },
    {
      code: "wider_stance",
      text: "Move your feet further apart.",
      parts: ["leg"],
      isWrong: (m) => m.ankleDistance < 1.5,
    },
    {
      code: "torso_upright",
      text: "Keep your upper body upright. Don't lean to the {side}.",
      parts: ["trunk"],
      side: "each",
      isWrong: (m, side) => m.lean > 20 && m.leanSide === side,
    },
  ],
};
