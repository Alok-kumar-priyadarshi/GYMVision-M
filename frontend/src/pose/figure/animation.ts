import { drawSkeleton } from "../drawSkeleton";
import type { Cue, Point, Pose } from "../types";
import { between, FLOOR, toPose, type Body } from "./body";
import { repOf, type Movement } from "./movements";

/** The time from one position to the next. */
export const STEP_MS = 900;
/** The part of a step with movement. After that, the figure stands still for a moment. */
const MOVING_PART = 0.7;

/** The part of the big test picture that we show. All movements fit into it. */
const VIEW = { left: 260, top: 5, width: 840 };
const LINE_WIDTH = 18;
const HEAD_RADIUS = 28;

/** All positions of one rep, or of two if the sides alternate. */
export function positionsOf(movement: Movement): Body[] {
  const shown = { ...movement, ...movement.preview };
  const reps = shown.alternates ? [0, 1] : [0];
  return reps.flatMap((i) => [shown.start, ...repOf(shown, i)]);
}

/** Where the body is after some time. After the last position it starts again. */
export function bodyAt(positions: Body[], time: number): Body {
  const step = Math.floor(time / STEP_MS);
  const part = Math.min(1, (time / STEP_MS - step) / MOVING_PART);
  const from = positions[step % positions.length];
  const to = positions[(step + 1) % positions.length];
  // Starts and ends slowly, like a real movement.
  return between(from, to, (1 - Math.cos(Math.PI * part)) / 2);
}

/** The body points for the picture. In a push-up, the hands and the feet are on the floor. */
export function toPreview(body: Body): Pose {
  const pose = toPose(body);
  const lower = (a: Point, b: Point) => (a.y > b.y ? a : b);
  const hand = lower(pose[15], pose[16]);
  const foot = lower(pose[27], pose[28]);
  if (body.hipHeight !== null || hand.y <= foot.y) return pose;

  // The hands would be below the floor, so the body is turned around the foot.
  const angle = -Math.atan2(hand.y - foot.y, hand.x - foot.x);
  return pose.map(({ x, y, visibility }) => ({
    x: foot.x + (x - foot.x) * Math.cos(angle) - (y - foot.y) * Math.sin(angle),
    y: foot.y + (x - foot.x) * Math.sin(angle) + (y - foot.y) * Math.cos(angle),
    visibility,
  }));
}

export function drawFigure(
  canvas: CanvasRenderingContext2D,
  body: Body,
  mistakes: Cue[] = [],
): void {
  const scale = canvas.canvas.width / VIEW.width;
  const pose = toPreview(body).map((p) => ({
    x: (p.x - VIEW.left) * scale,
    y: (p.y - VIEW.top) * scale,
    visibility: p.visibility,
  }));
  drawSkeleton(canvas, pose, mistakes, false, LINE_WIDTH * scale);
  canvas.fillStyle = "#FFFFFF";
  canvas.fillRect(0, (FLOOR + 22 - VIEW.top) * scale, canvas.canvas.width, 2);
  canvas.beginPath();
  canvas.arc(pose[0].x, pose[0].y, HEAD_RADIUS * scale, 0, 2 * Math.PI);
  canvas.fill();
}

export const wantsLessMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
