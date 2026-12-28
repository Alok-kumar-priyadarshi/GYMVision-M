import { toCue, type Exercise, type Mistake } from "./exercises/exercise";
import { partVisibility, type Measurements } from "./measurements";
import { SIDES, type Cue, type Pose, type Side } from "./types";

const REACTION_MS = 300;
const MIN_VISIBILITY = 0.6;

/** What the rep counters know, needed for mistakes such as "at the peak". */
export interface MovementState {
  workingSides: Side[];
  isAtPeak: (side: Side) => boolean;
  isMoving: (side: Side) => boolean;
}

/** Finds posture mistakes. Short tracking errors are ignored. */
export class MistakeFinder {
  /** When a mistake was seen first, and when it was seen last. */
  private readonly seen = new Map<string, { since: number; last: number }>();

  constructor(private readonly exercise: Exercise) {}

  update(m: Measurements, pose: Pose, movement: MovementState, time: number): Cue[] {
    const active: Cue[] = [];
    for (const mistake of this.exercise.mistakes) {
      for (const [workingSide, checkedSide] of sidesToCheck(mistake, movement.workingSides)) {
        const isWrong =
          isRightMoment(mistake, movement, workingSide) &&
          isVisible(mistake, pose, m, checkedSide) &&
          mistake.isWrong(m, checkedSide ?? m.nearSide);
        if (!this.isActive(`${mistake.code}.${checkedSide}`, isWrong, mistake, time)) continue;
        const correction = { ...mistake, side: checkedSide };
        active.push(toCue(correction, workingSide));
      }
    }
    return active;
  }

  reset(): void {
    this.seen.clear();
  }

  private isActive(key: string, isWrong: boolean, mistake: Mistake, time: number): boolean {
    const entry = this.seen.get(key);
    if (isWrong) {
      const since = entry?.since ?? time;
      this.seen.set(key, { since, last: time });
      // "Instant" still needs a second frame, so that one bad frame is ignored.
      const needed = mistake.instant || mistake.when === "peak" ? 1 : REACTION_MS;
      return time - since >= needed;
    }
    if (entry && time - entry.last > REACTION_MS) this.seen.delete(key);
    return false;
  }
}

/** Pairs of the working side and the side that is checked. */
function sidesToCheck(mistake: Mistake, workingSides: Side[]): [Side, Side | undefined][] {
  switch (mistake.side) {
    case undefined:
      return [[workingSides[0], undefined]];
    case "each":
      return SIDES.map((side) => [side, side]);
    case "working":
      return workingSides.map((side) => [side, side]);
    case "other":
      return workingSides.map((side) => [side, side === "left" ? "right" : "left"]);
    default:
      return [[workingSides[0], mistake.side]];
  }
}

function isRightMoment(mistake: Mistake, movement: MovementState, side: Side): boolean {
  if (mistake.when === "peak") return movement.isAtPeak(side);
  if (mistake.when === "rest") return !movement.isMoving(side);
  return true;
}

function isVisible(mistake: Mistake, pose: Pose, m: Measurements, side: Side | undefined): boolean {
  return mistake.parts.every(
    (part) => partVisibility(pose, part, side ?? m.nearSide) >= MIN_VISIBILITY,
  );
}
