import { isStanding, type PhaseExercise } from "./exercise";

export const burpee: PhaseExercise = {
  kind: "phases",
  id: "burpee",
  view: "side",
  setup: "Stand sideways to the camera with plenty of space in front of you.",
  howTo:
    "Squat down, put your hands on the floor, jump back to a plank, jump your feet in, then jump up.",
  isStart: isStanding,
  isAtRest: (m) => m.near.knee >= 160 && m.lean <= 20 && !m.airborne,
  phases: [
    {
      isReached: (m) => m.near.knee <= 110,
      missing: {
        code: "full_plank",
        text: "Jump your feet further back into a full plank.",
        parts: ["leg"],
      },
    },
    {
      isReached: (m) => m.lean >= 60 && m.near.body >= 155,
      missing: {
        code: "full_plank",
        text: "Jump your feet further back into a full plank.",
        parts: ["leg"],
      },
    },
    {
      isReached: (m) => m.near.knee <= 110,
      missing: { code: "jump_at_top", text: "Finish with a jump.", parts: ["leg"] },
    },
    {
      isReached: (m) => m.airborne,
      missing: { code: "jump_at_top", text: "Finish with a jump.", parts: ["leg"] },
    },
  ],
  mistakes: [
    {
      code: "hips_up",
      text: "Lift your hips in the plank. They are too low.",
      parts: ["trunk"],
      isWrong: (m) => m.lean >= 60 && m.near.knee >= 140 && m.near.hipOffset < -0.12,
    },
    {
      code: "arms_overhead",
      text: "Raise your {side} arm above your head as you jump.",
      parts: ["arm"],
      side: "each",
      instant: true,
      isWrong: (m, side) => m.airborne && m[side].shoulder < 90,
    },
  ],
};
