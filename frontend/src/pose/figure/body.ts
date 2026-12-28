import type { Pose, Side } from "../types";

export const WIDTH = 1280;
export const HEIGHT = 720;
export const FLOOR = 600;
const TRUNK = 150;
const UPPER_ARM = 80;
const FOREARM = 70;
const THIGH = 110;
const LOWER_LEG = 110;

/** Two directions of a limb: upper arm and forearm, or thigh and lower leg. */
type Limb = [number, number];

/**
 * A stick figure, for the previews on the pages and for the tests. Directions are in degrees, like on a clock face:
 * 0 is up, 90 is right, 180 is down and 270 is left.
 */
export interface Body {
  view: "front" | "side";
  trunk: number;
  /** Less than 1 if the body part points towards the camera. */
  trunkScale: number;
  leftThighScale: number;
  rightThighScale: number;
  leftArm: Limb;
  rightArm: Limb;
  leftLeg: Limb;
  rightLeg: Limb;
  /** Height of a jump, in pixels. */
  jump: number;
  heelLift: number;
  hipHeight: number | null;
}

const BASE = {
  trunkScale: 1,
  leftThighScale: 1,
  rightThighScale: 1,
  jump: 0,
  heelLift: 0,
  hipHeight: null,
};
const mirror = ([a, b]: Limb): Limb => [360 - a, 360 - b];

/** Seen from the side, looking to the right. Both sides do the same. */
export const side = (trunk: number, arm: Limb, leg: Limb, extra: Partial<Body> = {}): Body => ({
  ...BASE,
  view: "side",
  trunk,
  leftArm: arm,
  rightArm: arm,
  leftLeg: leg,
  rightLeg: leg,
  ...extra,
});

/** Seen from the front. The limbs are for the left side, the right side is mirrored. */
export const front = (trunk: number, arm: Limb, leg: Limb, extra: Partial<Body> = {}): Body => ({
  ...BASE,
  view: "front",
  trunk,
  leftArm: arm,
  rightArm: mirror(arm),
  leftLeg: leg,
  rightLeg: mirror(leg),
  ...extra,
});

/** Swaps left and right, for exercises that alternate. */
export function swapSides(body: Body): Body {
  const turn = (limb: Limb) => (body.view === "front" ? mirror(limb) : limb);
  return {
    ...body,
    trunk: body.view === "front" ? -body.trunk : body.trunk,
    leftArm: turn(body.rightArm),
    rightArm: turn(body.leftArm),
    leftLeg: turn(body.rightLeg),
    rightLeg: turn(body.leftLeg),
    leftThighScale: body.rightThighScale,
    rightThighScale: body.leftThighScale,
  };
}

/** A body between two others. `part` goes from 0 to 1. */
export function between(from: Body, to: Body, part: number): Body {
  const mix = (a: number, b: number) => a + (b - a) * part;
  const limb = (a: Limb, b: Limb): Limb => [mix(a[0], b[0]), mix(a[1], b[1])];
  return {
    view: from.view,
    trunk: mix(from.trunk, to.trunk),
    trunkScale: mix(from.trunkScale, to.trunkScale),
    leftThighScale: mix(from.leftThighScale, to.leftThighScale),
    rightThighScale: mix(from.rightThighScale, to.rightThighScale),
    leftArm: limb(from.leftArm, to.leftArm),
    rightArm: limb(from.rightArm, to.rightArm),
    leftLeg: limb(from.leftLeg, to.leftLeg),
    rightLeg: limb(from.rightLeg, to.rightLeg),
    jump: mix(from.jump, to.jump),
    heelLift: mix(from.heelLift, to.heelLift),
    hipHeight:
      from.hipHeight === null || to.hipHeight === null ? null : mix(from.hipHeight, to.hipHeight),
  };
}

/** Turns the stick figure into the 33 body points that MediaPipe would return. */
export function toPose(body: Body): Pose {
  const go = (from: { x: number; y: number }, direction: number, length: number) => ({
    x: from.x + Math.sin((direction * Math.PI) / 180) * length,
    y: from.y - Math.cos((direction * Math.PI) / 180) * length,
  });
  const hips = { x: WIDTH / 2, y: 0 };
  const shoulders = go(hips, body.trunk, TRUNK * body.trunkScale);
  const isFront = body.view === "front";

  const build = (s: Side) => {
    // In side view both sides are almost at the same place.
    const sign = s === "left" ? 1 : -1;
    const across = isFront ? body.trunk + 90 : 90;
    const [arm, leg] = s === "left" ? [body.leftArm, body.leftLeg] : [body.rightArm, body.rightLeg];
    const scale = s === "left" ? body.leftThighScale : body.rightThighScale;
    const shoulder = go(shoulders, across, sign * (isFront ? 45 : 5));
    const elbow = go(shoulder, arm[0], UPPER_ARM);
    const wrist = go(elbow, arm[1], FOREARM);
    const hip = go(hips, across, sign * (isFront ? 30 : 5));
    const knee = go(hip, leg[0], THIGH * scale);
    const ankle = go(knee, leg[1], LOWER_LEG);
    const heel = { x: ankle.x - 5, y: ankle.y + 10 };
    const toe = { x: heel.x + (isFront ? sign * 10 : 40), y: heel.y + body.heelLift };
    return { shoulder, elbow, wrist, hip, knee, ankle, heel, toe };
  };

  const left = build("left");
  const right = build("right");
  const lowestAnkle = Math.max(left.ankle.y, right.ankle.y);
  const shift =
    body.hipHeight === null
      ? FLOOR - lowestAnkle - body.jump - body.heelLift
      : FLOOR - body.hipHeight;

  const head = go(shoulders, body.trunk, 40);
  const pose: Pose = Array.from({ length: 33 }, () => ({
    x: head.x,
    y: head.y + shift,
    visibility: 1,
  }));
  const joints = ["shoulder", "elbow", "wrist", "hip", "knee", "ankle", "heel", "toe"] as const;
  const firstIndex = {
    shoulder: 11,
    elbow: 13,
    wrist: 15,
    hip: 23,
    knee: 25,
    ankle: 27,
    heel: 29,
    toe: 31,
  };
  for (const joint of joints) {
    pose[firstIndex[joint]] = { ...left[joint], y: left[joint].y + shift, visibility: 1 };
    pose[firstIndex[joint] + 1] = { ...right[joint], y: right[joint].y + shift, visibility: 0.8 };
  }
  return pose;
}
