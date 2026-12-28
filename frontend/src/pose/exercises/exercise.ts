import type { Measurements } from "../measurements";
import { otherSide, SIDES, type BodyPart, type Cue, type Side } from "../types";

/** A sentence about a body part. {side} becomes "left" or "right". */
export interface Correction {
  code: string;
  text: string;
  parts: BodyPart[];
  /** "working" is the side that does the movement, for example the front leg. */
  side?: Side | "working" | "other";
}

export interface Mistake extends Omit<Correction, "side"> {
  /** "each" checks the left and the right side separately. */
  side?: Side | "working" | "other" | "each";
  /** When it is checked. Normally always. */
  when?: "peak" | "rest";
  /** Reacts at once, for things that are over quickly. */
  instant?: boolean;
  isWrong: (m: Measurements, side: Side) => boolean;
}

interface BaseExercise {
  id: string;
  view: "front" | "side";
  setup: string;
  howTo: string;
  /** Which points must be visible, besides the shoulders and hips. */
  needsArms?: boolean;
  needsLegs?: boolean;
  needsFarSide?: boolean;
  isStart: (m: Measurements) => boolean;
  /** Nothing is counted while this is false, for example when the user stands up. */
  isInPosition?: (m: Measurements) => boolean;
  mistakes: Mistake[];
}

export interface RepExercise extends BaseExercise {
  kind: "reps";
  /** "eachSide" counts the left and the right side separately and adds them up. */
  counters: "one" | "eachSide";
  /** One value for each measurement: 0 at rest and 1 at the peak. */
  progress: (m: Measurements, side: Side) => number[];
  /** What to say if a measurement did not reach its peak, in the same order. */
  halfReps: Correction[];
  workingSide?: (m: Measurements) => Side;
  minRepMs?: number;
}

/** An exercise with several steps in a fixed order. The last one is a jump. */
export interface PhaseExercise extends BaseExercise {
  kind: "phases";
  phases: { isReached: (m: Measurements) => boolean; missing: Correction }[];
  isAtRest: (m: Measurements) => boolean;
}

export interface HoldExercise extends BaseExercise {
  kind: "hold";
  isInPosition: (m: Measurements) => boolean;
  changeSides?: boolean;
}

export type Exercise = RepExercise | PhaseExercise | HoldExercise;

export const FAST_REP_MS = 250;
export const LOW_LAPTOP = "Put the laptop low, near floor level. ";

export const isStanding = (m: Measurements) =>
  m.lean <= 30 && m.left.knee >= 145 && m.right.knee >= 145;

export function toCue(correction: Correction | Mistake, workingSide: Side): Cue {
  const { code, text, parts, side } = correction;
  if (side === undefined || side === "each") return { code, text, parts };
  const actual =
    side === "working" ? workingSide : side === "other" ? otherSide(workingSide) : side;
  return { code, parts, side: actual, text: text.replace("{side}", actual) };
}

/** Every sentence of an exercise, so that the audio can be prepared. */
export function allSentences(exercise: Exercise): string[] {
  const corrections: { text: string }[] = [
    ...(exercise.kind === "reps" ? exercise.halfReps : []),
    ...(exercise.kind === "phases" ? exercise.phases.map((p) => p.missing) : []),
    ...exercise.mistakes,
  ];
  const texts = corrections.flatMap(({ text }) =>
    text.includes("{side}") ? SIDES.map((side) => text.replace("{side}", side)) : [text],
  );
  return [...new Set([exercise.setup, exercise.howTo, ...texts])];
}
