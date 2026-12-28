import { progressBetween } from "../repCounter";
import { LOW_LAPTOP, type RepExercise } from "./exercise";

export const shoulderTaps: RepExercise = {
  kind: "reps",
  id: "shoulder_taps",
  view: "front",
  setup: LOW_LAPTOP + "Get into a high plank, facing the camera.",
  howTo: "Lift one hand to touch the opposite shoulder, put it down, then change hands.",
  needsArms: true,
  needsLegs: false,
  isStart: (m) =>
    m.shouldersAboveHips < 0.7 && m.left.tapDistance >= 1.3 && m.right.tapDistance >= 1.3,
  isInPosition: (m) => m.shouldersAboveHips < 0.8,
  counters: "eachSide",
  progress: (m, side) => [progressBetween(m[side].tapDistance, 1.3, 0.5)],
  halfReps: [
    {
      code: "reach_shoulder",
      text: "Bring your {side} hand all the way up to your shoulder.",
      parts: ["arm"],
      side: "working",
    },
  ],
  mistakes: [
    {
      code: "level_hips",
      text: "Keep your hips level. Don't tip to the {side}.",
      parts: ["trunk"],
      side: "each",
      isWrong: (m, side) => m.hipTilt > 15 && m.lowerHip === side,
    },
    {
      code: "hands_under",
      text: "Place your {side} hand under your shoulder.",
      parts: ["arm"],
      side: "each",
      when: "rest",
      isWrong: (m, side) => m[side].handOutsideShoulder > 0.4,
    },
  ],
};
