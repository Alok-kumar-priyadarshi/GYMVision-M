import { progressBetween } from "../repCounter";
import { isStanding, type RepExercise } from "./exercise";

export const sideLunge: RepExercise = {
  kind: "reps",
  id: "side_lunge",
  view: "front",
  setup: "Face the camera with your feet together and space on both sides.",
  howTo:
    "Step wide to one side, bend that knee and push your hips back, then return to the middle.",
  isStart: isStanding,
  counters: "one",
  workingSide: (m) => (m.left.knee < m.right.knee ? "left" : "right"),
  progress: (m) => [progressBetween(m.hipHeight, 0.93, 0.7)],
  halfReps: [
    { code: "go_lower", text: "Bend your {side} knee more.", parts: ["leg"], side: "working" },
  ],
  mistakes: [
    {
      code: "straighten_leg",
      text: "Keep your {side} leg straight.",
      parts: ["leg"],
      side: "other",
      when: "peak",
      isWrong: (m, side) => m[side].knee < 155,
    },
    {
      code: "wider_step",
      text: "Take a wider step to the side.",
      parts: ["leg"],
      when: "peak",
      isWrong: (m) => m.ankleDistance < 2,
    },
    {
      code: "chest_up",
      text: "Lift your chest.",
      parts: ["trunk"],
      isWrong: (m) => m.trunkHeight < 0.7,
    },
  ],
};
