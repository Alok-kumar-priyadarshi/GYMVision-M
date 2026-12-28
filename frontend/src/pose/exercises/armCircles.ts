import { progressBetween } from "../repCounter";
import { isStanding, type RepExercise } from "./exercise";

export const armCircles: RepExercise = {
  kind: "reps",
  id: "arm_circles",
  view: "front",
  setup: "Face the camera and hold both arms straight out to the sides.",
  howTo: "Draw smooth circles with your arms, keeping them at shoulder height.",
  needsArms: true,
  isStart: (m) => isStanding(m) && m.left.shoulder >= 65 && m.right.shoulder >= 65,
  counters: "one",
  progress: (m) => [progressBetween(m.wristHeight, -0.1, 0.1)],
  halfReps: [{ code: "bigger_circles", text: "Make your circles bigger.", parts: ["arm"] }],
  mistakes: [
    {
      code: "raise_arms",
      text: "Raise your arms to shoulder height.",
      parts: ["arm"],
      isWrong: (m) => m.wristHeightAverage < -0.25,
    },
    {
      code: "lower_arms",
      text: "Lower your arms to shoulder height.",
      parts: ["arm"],
      isWrong: (m) => m.wristHeightAverage > 0.25,
    },
    {
      code: "straighten_arm",
      text: "Straighten your {side} elbow.",
      parts: ["arm"],
      side: "each",
      isWrong: (m, side) => m[side].elbow < 150,
    },
  ],
};
