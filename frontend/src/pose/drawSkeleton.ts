import type { BodyPart, Cue, Pose, Side } from "./types";

const CORRECT = "#22C55E";
const WRONG = "#EF4444";
const MIN_VISIBILITY = 0.3;

/** Two body points that are connected by a line. */
interface Bone {
  from: number;
  to: number;
  part: BodyPart;
  side?: Side;
}

const BONES: Bone[] = [
  { from: 11, to: 12, part: "trunk" },
  { from: 23, to: 24, part: "trunk" },
  { from: 11, to: 23, part: "trunk" },
  { from: 12, to: 24, part: "trunk" },
  { from: 11, to: 13, part: "arm", side: "left" },
  { from: 13, to: 15, part: "arm", side: "left" },
  { from: 12, to: 14, part: "arm", side: "right" },
  { from: 14, to: 16, part: "arm", side: "right" },
  { from: 23, to: 25, part: "leg", side: "left" },
  { from: 25, to: 27, part: "leg", side: "left" },
  { from: 27, to: 31, part: "leg", side: "left" },
  { from: 24, to: 26, part: "leg", side: "right" },
  { from: 26, to: 28, part: "leg", side: "right" },
  { from: 28, to: 32, part: "leg", side: "right" },
];

/**
 * Draws the body: green is correct, red is wrong. If there is a problem, for
 * example a hidden leg, the whole body is red because nothing is counted.
 */
export function drawSkeleton(
  canvas: CanvasRenderingContext2D,
  pose: Pose | null,
  mistakes: Cue[],
  hasProblem: boolean,
  lineWidth = canvas.canvas.height / 90,
): void {
  const { width, height } = canvas.canvas;
  canvas.clearRect(0, 0, width, height);
  if (!pose) return;

  canvas.lineCap = "round";
  for (const bone of BONES) {
    const [from, to] = [pose[bone.from], pose[bone.to]];
    if (Math.min(from.visibility, to.visibility) < MIN_VISIBILITY) continue;
    const isWrong = hasProblem || mistakes.some((mistake) => concerns(mistake, bone));
    canvas.strokeStyle = isWrong ? WRONG : CORRECT;
    canvas.lineWidth = isWrong ? 2 * lineWidth : lineWidth;
    canvas.beginPath();
    canvas.moveTo(from.x, from.y);
    canvas.lineTo(to.x, to.y);
    canvas.stroke();
  }
}

/** Without a side, a mistake concerns both sides. */
export function concerns(mistake: Cue, bone: Pick<Bone, "part" | "side">): boolean {
  const isSameSide = !mistake.side || !bone.side || mistake.side === bone.side;
  return mistake.parts.includes(bone.part) && isSameSide;
}
