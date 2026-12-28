import { distance, middle } from "./angles";
import type { Exercise } from "./exercises/exercise";
import { findNearSide } from "./measurements";
import { getJoint, SIDES, type Cue, type Joint, type Pose, type Side } from "./types";

export interface Picture {
  /** The user first, then other people. */
  poses: Pose[];
  /** Average brightness from 0 to 255. */
  brightness: number;
  width: number;
  height: number;
}

const MIN_BRIGHTNESS = 40;
const MIN_VISIBILITY = 0.5;
/** The far side is always partly hidden in side view, so we expect less. */
const MIN_FAR_VISIBILITY = 0.2;
const MIN_FRONT_VIEW = 0.5;
const MAX_SIDE_VIEW = 0.35;
/** MediaPipe sometimes finds the same person twice, almost at the same place. */
const SAME_PERSON_DISTANCE = 0.5;

const cue = (code: string, text: string, side?: Side): Cue => ({ code, text, parts: [], side });

export const PICTURE_PROBLEMS = {
  lowLight: cue("low_light", "It's too dark for me to see you. Please turn on a light."),
  stepBack: cue("step_back", "Step back until I can see your whole body."),
  armHidden: (side: Side) => cue("arm_hidden", `I can't see your ${side} arm.`, side),
  legHidden: (side: Side) => cue("leg_hidden", `I can't see your ${side} leg.`, side),
  faceCamera: cue("face_camera", "Turn to face the camera."),
  turnSideways: cue("turn_sideways", "Turn sideways to the camera."),
  secondPerson: cue("second_person", "Please make sure you are alone in the camera view."),
};

export const PICTURE_SENTENCES = Object.values(PICTURE_PROBLEMS).flatMap((p) =>
  typeof p === "function" ? SIDES.map((side) => p(side).text) : [p.text],
);

/** Finds the first reason why the user cannot be tracked, or null. */
export function findPictureProblem(picture: Picture, exercise: Exercise): Cue | null {
  const [user, other] = picture.poses;
  const isDark = picture.brightness < MIN_BRIGHTNESS;
  if (!user) return isDark ? PICTURE_PROBLEMS.lowLight : PICTURE_PROBLEMS.stepBack;
  if (other && isTooClose(user, other)) return PICTURE_PROBLEMS.secondPerson;

  const hidden = findHiddenPoint(user, picture, exercise);
  if (hidden) return isDark ? PICTURE_PROBLEMS.lowLight : hidden;

  const shoulderWidth = distance(user[11], user[12]);
  const trunk = distance(middle(user[11], user[12]), middle(user[23], user[24]));
  const ratio = shoulderWidth / Math.max(trunk, 1);
  if (exercise.view === "front" && ratio < MIN_FRONT_VIEW) return PICTURE_PROBLEMS.faceCamera;
  if (exercise.view === "side" && ratio > MAX_SIDE_VIEW) return PICTURE_PROBLEMS.turnSideways;
  return null;
}

function findHiddenPoint(user: Pose, picture: Picture, exercise: Exercise): Cue | null {
  const near = findNearSide(user);
  const joints: Joint[] = ["shoulder", "hip"];
  if (exercise.needsLegs !== false) joints.push("knee", "ankle");
  if (exercise.needsArms) joints.push("elbow", "wrist");

  for (const side of SIDES) {
    const isFar = exercise.view === "side" && side !== near;
    if (isFar && !exercise.needsFarSide) continue;
    for (const joint of joints) {
      const point = getJoint(user, joint, side);
      const isOutside =
        point.x < 0 || point.y < 0 || point.x > picture.width || point.y > picture.height;
      if (isOutside) return PICTURE_PROBLEMS.stepBack;
      if (point.visibility < (isFar ? MIN_FAR_VISIBILITY : MIN_VISIBILITY)) {
        const isArm = joint === "shoulder" || joint === "elbow" || joint === "wrist";
        return isArm ? PICTURE_PROBLEMS.armHidden(side) : PICTURE_PROBLEMS.legHidden(side);
      }
    }
  }
  return null;
}

function isTooClose(user: Pose, other: Pose): boolean {
  const hips = (pose: Pose) => middle(pose[23], pose[24]);
  const trunk = distance(middle(user[11], user[12]), hips(user));
  if (distance(hips(user), hips(other)) < SAME_PERSON_DISTANCE * trunk) return false;
  const a = boxAround(user);
  const b = boxAround(other);
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

function boxAround(pose: Pose) {
  const xs = pose.map((p) => p.x);
  const ys = pose.map((p) => p.y);
  return {
    left: Math.min(...xs),
    right: Math.max(...xs),
    top: Math.min(...ys),
    bottom: Math.max(...ys),
  };
}
