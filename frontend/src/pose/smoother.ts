import { distance } from "./angles";
import type { Pose } from "./types";

/** 1 uses only the newest frame. Smaller values are calmer but slower. */
const NEW_FRAME_WEIGHT = 0.75;
const RESET_AFTER_MS = 500;

/** Body points shake a little. This mixes each frame with the ones before. */
export class Smoother {
  private last: Pose | null = null;
  private lastTime = 0;

  smooth(pose: Pose, time: number): Pose {
    const last = time - this.lastTime > RESET_AFTER_MS ? null : this.last;
    this.lastTime = time;
    this.last = last
      ? pose.map((point, i) => ({
          x: last[i].x + (point.x - last[i].x) * NEW_FRAME_WEIGHT,
          y: last[i].y + (point.y - last[i].y) * NEW_FRAME_WEIGHT,
          visibility: point.visibility,
        }))
      : pose;
    return this.last;
  }
}

/** Keeps following the same person when a second one is in the picture. */
export class PersonPicker {
  private lastHip: { x: number; y: number } | null = null;

  /** Returns the user first and then the other people. */
  sort(poses: Pose[], pictureWidth: number, pictureHeight: number): Pose[] {
    const target = this.lastHip ?? { x: pictureWidth / 2, y: pictureHeight / 2 };
    const hip = (pose: Pose) => ({
      x: (pose[23].x + pose[24].x) / 2,
      y: (pose[23].y + pose[24].y) / 2,
    });
    const sorted = [...poses].sort((a, b) => distance(hip(a), target) - distance(hip(b), target));
    if (sorted.length > 0) this.lastHip = hip(sorted[0]);
    return sorted;
  }
}
