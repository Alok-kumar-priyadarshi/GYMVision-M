import { expect, test } from "vitest";

import { EXERCISES } from "../exercises";
import { bodyAt, positionsOf, STEP_MS, toPreview } from "./animation";
import { MOVEMENTS } from "./movements";

test("every exercise has a preview that stays in the picture and never jumps", () => {
  for (const id of EXERCISES.keys()) {
    const positions = positionsOf(MOVEMENTS[id]);
    let last = toPreview(bodyAt(positions, 0));
    for (let time = 0; time < positions.length * STEP_MS; time += 33) {
      const pose = toPreview(bodyAt(positions, time));
      const xs = pose.map((p) => p.x);
      const ys = pose.map((p) => p.y);
      expect(Math.min(...xs), id).toBeGreaterThan(260);
      expect(Math.max(...xs), id).toBeLessThan(1100);
      expect(Math.min(...ys), id).toBeGreaterThan(5);
      expect(Math.max(...ys), id).toBeLessThan(625);
      const moved = pose.map((p, i) => Math.hypot(p.x - last[i].x, p.y - last[i].y));
      expect(Math.max(...moved), `${id} at ${time} ms`).toBeLessThan(60);
      last = pose;
    }
  }
});
