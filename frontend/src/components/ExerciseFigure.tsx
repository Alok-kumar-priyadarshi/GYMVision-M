import { useEffect, useRef } from "react";

import {
  bodyAt,
  drawFigure,
  positionsOf,
  STEP_MS,
  wantsLessMotion,
} from "../pose/figure/animation";
import { MOVEMENTS } from "../pose/figure/movements";
import styles from "./ExerciseFigure.module.css";

/** A stick figure that shows the exercise. It moves only while `isPlaying` is true. */
export function ExerciseFigure({ id, isPlaying }: { id: string; isPlaying: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!.getContext("2d")!;
    const movement = MOVEMENTS[id];
    if (!movement) return;
    const positions = positionsOf(movement);
    if (!isPlaying || wantsLessMotion()) {
      drawFigure(canvas, positions[1]);
      return;
    }
    const startedAt = performance.now();
    let nextFrame = 0;
    const loop = (now: number) => {
      // One step later, because the still picture already shows the second position.
      drawFigure(canvas, bodyAt(positions, now - startedAt + STEP_MS));
      nextFrame = requestAnimationFrame(loop);
    };
    nextFrame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(nextFrame);
  }, [id, isPlaying]);

  return <canvas ref={ref} width={480} height={360} className={styles.figure} aria-hidden="true" />;
}
