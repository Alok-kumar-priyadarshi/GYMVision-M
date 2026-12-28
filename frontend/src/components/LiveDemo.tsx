import { useEffect, useRef, useState } from "react";

import { EXERCISES } from "../pose/exercises";
import { bodyAt, drawFigure, STEP_MS, wantsLessMotion } from "../pose/figure/animation";
import { HEIGHT, toPose, WIDTH } from "../pose/figure/body";
import { MOVEMENTS } from "../pose/figure/movements";
import { SetTracker } from "../pose/setTracker";
import styles from "./LiveDemo.module.css";

const { start, rep, mistakes } = MOVEMENTS.squat;

/**
 * A stick figure does squats in front of the real tracker, so the count, the
 * colours and the sentences are the same as in a workout.
 */
export function LiveDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isWrong, setIsWrong] = useState(false);
  const isWrongRef = useRef(false);
  const [count, setCount] = useState(0);
  const [mistake, setMistake] = useState("");

  useEffect(() => {
    const canvas = canvasRef.current!.getContext("2d")!;
    drawFigure(canvas, start);
    if (wantsLessMotion()) return;

    const tracker = new SetTracker(EXERCISES.get("squat")!, Infinity);
    let startedAt: number | null = null;
    let currentRep = -1;
    let lowest = rep[0];
    let nextFrame = 0;
    const loop = (time: number) => {
      nextFrame = requestAnimationFrame(loop);
      let body = start;
      if (startedAt !== null) {
        const passed = time - startedAt;
        const repNumber = Math.floor(passed / (2 * STEP_MS));
        // The buttons change the next rep, not the one that is going on.
        if (repNumber !== currentRep) lowest = isWrongRef.current ? mistakes.chest_up : rep[0];
        currentRep = repNumber;
        body = bodyAt([start, lowest], passed);
      }
      const picture = { poses: [toPose(body)], brightness: 255, width: WIDTH, height: HEIGHT };
      const view = tracker.update({ ...picture, time });
      if (view.phase === "ready") {
        tracker.begin();
        startedAt = time;
      }
      drawFigure(canvas, body, view.mistakes);
      setCount(view.count);
      setMistake(view.mistakes[0]?.text ?? "");
    };
    nextFrame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(nextFrame);
  }, []);

  function choose(value: boolean) {
    isWrongRef.current = value;
    setIsWrong(value);
  }

  return (
    <div className={styles.demo}>
      <div className={styles.stage}>
        <canvas ref={canvasRef} width={960} height={720} aria-hidden="true" />
        <p className={styles.count}>
          {count}
          <small>squats</small>
        </p>
        <p className={mistake ? styles.wrong : styles.correct}>
          {mistake ? `✗ ${mistake}` : "✓ Good form. Keep going."}
        </p>
      </div>
      <div className="choices" role="group" aria-label="How the figure moves">
        <button type="button" aria-pressed={!isWrong} onClick={() => choose(false)}>
          Good form
        </button>
        <button type="button" aria-pressed={isWrong} onClick={() => choose(true)}>
          Lean too far forward
        </button>
      </div>
    </div>
  );
}
