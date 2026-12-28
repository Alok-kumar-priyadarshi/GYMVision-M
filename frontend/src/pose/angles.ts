import type { Point } from "./types";

type XY = Pick<Point, "x" | "y">;

const toDegrees = (radians: number) => (radians * 180) / Math.PI;

export const distance = (a: XY, b: XY) => Math.hypot(a.x - b.x, a.y - b.y);

export function middle(a: Point, b: Point): Point {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    visibility: Math.min(a.visibility, b.visibility),
  };
}

/** The angle at `joint`, from 0 to 180 degrees. A straight limb is 180. */
export function angleAt(a: XY, joint: XY, b: XY): number {
  const first = Math.atan2(a.y - joint.y, a.x - joint.x);
  const second = Math.atan2(b.y - joint.y, b.x - joint.x);
  const difference = Math.abs(toDegrees(first - second));
  return difference > 180 ? 360 - difference : difference;
}

/** How far the line from `bottom` to `top` leans away from upright. */
export function leanFromVertical(bottom: XY, top: XY): number {
  return toDegrees(Math.atan2(Math.abs(top.x - bottom.x), bottom.y - top.y));
}

/** The angle of the line from `from` to `to` above the floor. */
export function riseFromFloor(from: XY, to: XY): number {
  return toDegrees(Math.atan2(from.y - to.y, Math.abs(to.x - from.x)));
}

/** How far `point` is above (+) or below (-) the line from `a` to `b`. */
export function heightAboveLine(point: XY, a: XY, b: XY): number {
  const length = distance(a, b) || 1;
  const cross = (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);
  const isLeftToRight = b.x >= a.x;
  return ((isLeftToRight ? -1 : 1) * cross) / length;
}
