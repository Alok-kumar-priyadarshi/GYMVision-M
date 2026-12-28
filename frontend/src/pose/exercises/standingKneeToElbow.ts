import { progressBetween } from "../repCounter";
import { otherSide } from "../types";
import { isStanding, type RepExercise } from "./exercise";

export const standingKneeToElbow: RepExercise = {
  kind: "reps",
  id: "standing_knee_to_elbow",
  view: "front",
  setup: "Face the camera with your feet hip width apart and your hands beside your head.",
  howTo: "Lift one knee and bring the opposite elbow down to meet it, then change sides.",
  needsArms: true,
  isStart: isStanding,
  counters: "eachSide",
  progress: (m, side) => [
    progressBetween(m[side].kneeHeight, -0.8, -0.2),
    progressBetween(m[otherSide(side)].elbowKnee, 1, 0.5),
  ],
  halfReps: [
    { code: "knee_higher", text: "Lift your {side} knee higher.", parts: ["leg"], side: "working" },
    {
      code: "elbow_closer",
      text: "Bring your {side} elbow closer to the opposite knee.",
      parts: ["arm"],
      side: "other",
    },
  ],
  mistakes: [],
};
