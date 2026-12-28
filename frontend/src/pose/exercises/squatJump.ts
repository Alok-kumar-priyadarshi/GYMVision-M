import { isStanding, type PhaseExercise } from "./exercise";

export const squatJump: PhaseExercise = {
  kind: "phases",
  id: "squat_jump",
  view: "side",
  setup: "Stand sideways to the camera with your feet shoulder width apart.",
  howTo: "Lower into a squat, jump straight up, then land softly with bent knees.",
  isStart: isStanding,
  isAtRest: (m) => m.near.knee >= 160 && !m.airborne,
  phases: [
    {
      isReached: (m) => m.near.knee <= 110,
      missing: { code: "go_lower", text: "Squat lower before you jump.", parts: ["leg"] },
    },
    {
      isReached: (m) => m.airborne,
      missing: {
        code: "jump_higher",
        text: "Push harder through your feet and jump higher.",
        parts: ["leg"],
      },
    },
  ],
  mistakes: [
    {
      code: "soft_landing",
      text: "Bend your knees as you land.",
      parts: ["leg"],
      instant: true,
      isWrong: (m) => m.sinceLanding >= 200 && m.sinceLanding <= 350 && m.near.knee > 155,
    },
    {
      code: "chest_up",
      text: "Lift your chest. You are leaning too far forward.",
      parts: ["trunk"],
      isWrong: (m) => m.lean > 50,
    },
  ],
};
