import {
  angleAt,
  distance,
  heightAboveLine,
  leanFromVertical,
  middle,
  riseFromFloor,
} from "./angles";
import { getJoint, otherSide, type BodyPart, type Joint, type Pose, type Side } from "./types";

/** Sizes and heights of the user in the start position, in pixels. */
export interface StartPosition {
  pose: Pose;
  nearSide: Side;
  shoulderWidth: number;
  trunk: number;
  leg: number;
  thigh: number;
  arm: number;
  foot: number;
  thighHeight: number;
  hipHeight: number;
}

/** What we know about one side of the body. The names are explained in docs/07. */
export interface SideMeasurements {
  knee: number;
  hip: number;
  elbow: number;
  shoulder: number;
  body: number;
  legRise: number;
  legOut: number;
  heelLift: number;
  kneeHeight: number;
  hipOffset: number;
  hipOffsetToKnee: number;
  tapDistance: number;
  elbowKnee: number;
  kneeInsideAnkle: number;
  handOutsideShoulder: number;
  kneeBeforeToe: number;
  kneeBeforeAnkle: number;
  elbowFromShoulder: number;
  headLift: number;
  shoulderLift: number;
  wristLift: number;
  ankleLift: number;
}

export interface Measurements {
  left: SideMeasurements;
  right: SideMeasurements;
  /** The side that is closer to the camera in side view. */
  near: SideMeasurements;
  nearSide: Side;
  lean: number;
  leanSide: Side;
  trunkRise: number;
  thighDrop: number;
  hipHeight: number;
  wristHeight: number;
  /** The average height during the last second. */
  wristHeightAverage: number;
  ankleDistance: number;
  stepLength: number;
  trunkHeight: number;
  /** How far the shoulders are above the hips, in shoulder widths. */
  shouldersAboveHips: number;
  hipTilt: number;
  lowerHip: Side;
  lowerShoulder: Side;
  frontLeg: Side;
  airborne: boolean;
  /** Milliseconds since the last landing, or Infinity. */
  sinceLanding: number;
}

const AIRBORNE_LIFT = 0.08;

const both = <T>(read: (side: Side) => T): [T, T] => [read("left"), read("right")];
const average = ([a, b]: [number, number]) => (a + b) / 2;

const legLength = (pose: Pose, side: Side) =>
  distance(getJoint(pose, "hip", side), getJoint(pose, "knee", side)) +
  distance(getJoint(pose, "knee", side), getJoint(pose, "ankle", side));

const armLength = (pose: Pose, side: Side) =>
  distance(getJoint(pose, "shoulder", side), getJoint(pose, "elbow", side)) +
  distance(getJoint(pose, "elbow", side), getJoint(pose, "wrist", side));

const VISIBILITY_JOINTS: Joint[] = ["shoulder", "hip", "knee", "ankle"];

/** The side of the body that is easier to see. */
export function findNearSide(pose: Pose): Side {
  const [left, right] = both((side) =>
    VISIBILITY_JOINTS.reduce((sum, joint) => sum + getJoint(pose, joint, side).visibility, 0),
  );
  return left >= right ? "left" : "right";
}

/** Uses the average of several frames, because single frames shake. */
export function measureStart(poses: Pose[]): StartPosition {
  const pose = poses[0].map((_, i) => ({
    x: poses.reduce((sum, p) => sum + p[i].x, 0) / poses.length,
    y: poses.reduce((sum, p) => sum + p[i].y, 0) / poses.length,
    visibility: poses.reduce((sum, p) => sum + p[i].visibility, 0) / poses.length,
  }));
  const at = (joint: Joint, side: Side) => getJoint(pose, joint, side);
  const atLeast1 = (value: number) => Math.max(value, 1);
  return {
    pose,
    nearSide: findNearSide(pose),
    shoulderWidth: atLeast1(distance(at("shoulder", "left"), at("shoulder", "right"))),
    trunk: atLeast1(average(both((s) => distance(at("shoulder", s), at("hip", s))))),
    leg: atLeast1(average(both((s) => legLength(pose, s)))),
    thigh: atLeast1(average(both((s) => distance(at("hip", s), at("knee", s))))),
    arm: atLeast1(average(both((s) => armLength(pose, s)))),
    foot: atLeast1(average(both((s) => distance(at("heel", s), at("toe", s))))),
    thighHeight: atLeast1(average(both((s) => at("knee", s).y - at("hip", s).y))),
    hipHeight: atLeast1(
      Math.max(...both((s) => at("ankle", s).y)) - average(both((s) => at("hip", s).y)),
    ),
  };
}

/** Remembers what cannot be seen in a single frame. */
export class Measurer {
  private wristAverage: number | null = null;
  private wasAirborne = false;
  private landedAt = -Infinity;
  private lastTime: number | null = null;

  constructor(private readonly start: StartPosition) {}

  measure(pose: Pose, time: number): Measurements {
    const { start } = this;
    const at = (joint: Joint, side: Side) => getJoint(pose, joint, side);
    const lift = (joint: Joint, side: Side) =>
      getJoint(start.pose, joint, side).y - at(joint, side).y;

    const shoulders = middle(at("shoulder", "left"), at("shoulder", "right"));
    const hips = middle(at("hip", "left"), at("hip", "right"));
    const { nearSide } = start;
    // +1 if the user looks to the right side of the picture, otherwise -1.
    const facing = at("toe", nearSide).x >= at("heel", nearSide).x ? 1 : -1;
    // +1 if the user's left side is on the right side of the picture.
    const leftIsRight = at("hip", "left").x >= at("hip", "right").x ? 1 : -1;

    const side = (s: Side): SideMeasurements => {
      const outwards = s === "left" ? leftIsRight : -leftIsRight;
      const [shoulder, elbow, wrist] = [at("shoulder", s), at("elbow", s), at("wrist", s)];
      const [hip, knee, ankle, toe] = [at("hip", s), at("knee", s), at("ankle", s), at("toe", s)];
      return {
        knee: angleAt(hip, knee, ankle),
        hip: angleAt(shoulder, hip, knee),
        elbow: angleAt(shoulder, elbow, wrist),
        shoulder: angleAt(elbow, shoulder, hip),
        body: angleAt(shoulder, hip, ankle),
        legRise: riseFromFloor(hip, ankle),
        legOut: leanFromVertical(ankle, hip),
        heelLift: lift("heel", s) / start.foot,
        kneeHeight: (hip.y - knee.y) / start.thigh,
        hipOffset: heightAboveLine(hip, shoulder, ankle) / start.trunk,
        hipOffsetToKnee: heightAboveLine(hip, shoulder, knee) / start.trunk,
        tapDistance: distance(wrist, at("shoulder", otherSide(s))) / start.shoulderWidth,
        elbowKnee: distance(elbow, at("knee", otherSide(s))) / start.trunk,
        kneeInsideAnkle: ((ankle.x - knee.x) * outwards) / start.shoulderWidth,
        handOutsideShoulder: ((wrist.x - shoulder.x) * outwards) / start.shoulderWidth,
        kneeBeforeToe: ((knee.x - toe.x) * facing) / start.leg,
        kneeBeforeAnkle: ((knee.x - ankle.x) * facing) / start.leg,
        elbowFromShoulder: Math.abs(elbow.x - shoulder.x) / start.trunk,
        headLift: lift("ear", s) / start.trunk,
        shoulderLift: lift("shoulder", s) / start.trunk,
        wristLift: lift("wrist", s) / start.trunk,
        ankleLift: lift("ankle", s) / start.trunk,
      };
    };

    const [left, right] = both(side);
    const near = nearSide === "left" ? left : right;
    // In side view one side is hidden, so only the near side is used for the lean.
    const [bottom, top] = this.isSideView()
      ? [at("hip", nearSide), at("shoulder", nearSide)]
      : [hips, shoulders];
    const wristHeight = average(both((s) => at("shoulder", s).y - at("wrist", s).y)) / start.arm;
    const airborne = both((s) => lift("ankle", s)).every((l) => l > AIRBORNE_LIFT * start.leg);
    this.remember(wristHeight, airborne, time);

    return {
      left,
      right,
      near,
      nearSide,
      lean: leanFromVertical(bottom, top),
      leanSide: (top.x - bottom.x) * leftIsRight >= 0 ? "left" : "right",
      trunkRise: riseFromFloor(bottom, top),
      thighDrop: average(both((s) => at("knee", s).y - at("hip", s).y)) / start.thighHeight,
      hipHeight:
        (Math.max(at("ankle", "left").y, at("ankle", "right").y) - hips.y) / start.hipHeight,
      wristHeight,
      wristHeightAverage: this.wristAverage ?? wristHeight,
      ankleDistance: distance(at("ankle", "left"), at("ankle", "right")) / start.shoulderWidth,
      stepLength: distance(at("ankle", "left"), at("ankle", "right")) / start.leg,
      trunkHeight: (hips.y - shoulders.y) / start.trunk,
      shouldersAboveHips: (hips.y - shoulders.y) / start.shoulderWidth,
      hipTilt: Math.abs(riseFromFloor(at("hip", "left"), at("hip", "right"))),
      lowerHip: at("hip", "left").y >= at("hip", "right").y ? "left" : "right",
      lowerShoulder: at("shoulder", "left").y >= at("shoulder", "right").y ? "left" : "right",
      frontLeg: (at("ankle", "left").x - at("ankle", "right").x) * facing >= 0 ? "left" : "right",
      airborne,
      sinceLanding: time - this.landedAt,
    };
  }

  private isSideView(): boolean {
    return this.start.shoulderWidth / this.start.trunk < 0.42;
  }

  private remember(wristHeight: number, airborne: boolean, time: number): void {
    const elapsed = this.lastTime === null ? 0 : time - this.lastTime;
    const weight = Math.min(elapsed / 1000, 1);
    this.wristAverage =
      this.wristAverage === null
        ? wristHeight
        : this.wristAverage + (wristHeight - this.wristAverage) * weight;
    if (this.wasAirborne && !airborne) this.landedAt = time;
    this.wasAirborne = airborne;
    this.lastTime = time;
  }
}

const PART_JOINTS: Record<BodyPart, Joint[]> = {
  arm: ["shoulder", "elbow", "wrist"],
  leg: ["hip", "knee", "ankle"],
  trunk: ["shoulder", "hip"],
};

/** The lowest visibility of the points that belong to a body part. */
export function partVisibility(pose: Pose, part: BodyPart, side: Side): number {
  return Math.min(...PART_JOINTS[part].map((joint) => getJoint(pose, joint, side).visibility));
}
