export type Side = "left" | "right";
export const SIDES: Side[] = ["left", "right"];
export const otherSide = (side: Side): Side => (side === "left" ? "right" : "left");

/** A body point in pixels. `visibility` is 0 to 1. y grows downwards. */
export interface Point {
  x: number;
  y: number;
  visibility: number;
}

/** The 33 body points of one person. */
export type Pose = Point[];

export type Joint =
  "ear" | "shoulder" | "elbow" | "wrist" | "hip" | "knee" | "ankle" | "heel" | "toe";

/** The first number is the left point, the second one is the right point. */
const JOINT_INDEX: Record<Joint, [number, number]> = {
  ear: [7, 8],
  shoulder: [11, 12],
  elbow: [13, 14],
  wrist: [15, 16],
  hip: [23, 24],
  knee: [25, 26],
  ankle: [27, 28],
  heel: [29, 30],
  toe: [31, 32],
};

export function getJoint(pose: Pose, joint: Joint, side: Side): Point {
  return pose[JOINT_INDEX[joint][side === "left" ? 0 : 1]];
}

export type BodyPart = "arm" | "leg" | "trunk";

/** Something to show and say. Without a side, both sides are meant. */
export interface Cue {
  code: string;
  text: string;
  parts: BodyPart[];
  side?: Side;
}
