import { describe, expect, it, vi } from "vitest";

import { Voice } from "./voice";

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

/** A voice without a server and without sound. `finish` ends the sentence. */
function createVoice() {
  const spoken: string[] = [];
  let finish = () => {};
  const load = vi.fn((text: string) => Promise.resolve(new Blob([text])));
  const voice = new Voice({
    load,
    play: async (audio, stop) => {
      spoken.push(await audio.text());
      await new Promise<void>((resolve) => {
        finish = resolve;
        stop.addEventListener("abort", () => resolve());
      });
    },
  });
  return { voice, spoken, load, finish: () => finish() };
}

describe("Voice", () => {
  it("asks for every sentence only once", async () => {
    const { voice, load } = createVoice();
    voice.prepare(["a", "b"]);
    await tick();
    voice.prepare(["a", "b", "c"]);
    await tick();
    expect(load.mock.calls.map(([text]) => text)).toEqual(["a", "b", "c"]);
  });

  it("does not speak a correction that is not ready", () => {
    expect(createVoice().voice.correct("a")).toBe(false);
  });

  it("speaks one correction at a time and repeats it only after 5 seconds", async () => {
    const { voice, spoken, finish } = createVoice();
    voice.prepare(["a", "b"]);
    await tick();
    expect(voice.correct("a", false, 0)).toBe(true);
    await tick();
    expect(voice.correct("b", false, 100)).toBe(false);
    finish();
    await tick();
    expect(voice.correct("a", false, 4000)).toBe(false);
    expect(voice.correct("a", false, 5000)).toBe(true);
    await tick();
    expect(spoken).toEqual(["a", "a"]);
  });

  it("lets an urgent sentence interrupt a correction", async () => {
    const { voice, spoken } = createVoice();
    voice.prepare(["a", "b"]);
    await tick();
    voice.correct("a");
    await tick();
    expect(voice.correct("b", true)).toBe(true);
    await tick();
    expect(spoken).toEqual(["a", "b"]);
  });

  it("speaks announcements one after another", async () => {
    const { voice, spoken, finish } = createVoice();
    void voice.announce("a");
    void voice.announce("b");
    await tick();
    expect(spoken).toEqual(["a"]);
    finish();
    await tick();
    expect(spoken).toEqual(["a", "b"]);
  });

  it("drops waiting announcements when it is stopped", async () => {
    const { voice, spoken } = createVoice();
    void voice.announce("a");
    const second = voice.announce("b");
    await tick();
    voice.stop();
    await second;
    expect(spoken).toEqual(["a"]);
    void voice.announce("c");
    await tick();
    expect(spoken).toEqual(["a", "c"]);
  });

  it("continues without sound if the Speech service is down", async () => {
    const voice = new Voice({
      load: () => Promise.reject(new Error("down")),
      play: () => Promise.resolve(),
    });
    await voice.announce("a");
    expect(voice.hasFailed).toBe(true);
    expect(voice.correct("a")).toBe(false);
  });

  it("is silent when muted", async () => {
    const { voice, spoken } = createVoice();
    voice.prepare(["a"]);
    await tick();
    voice.setMuted(true);
    await voice.announce("a");
    expect(voice.correct("a")).toBe(false);
    expect(spoken).toEqual([]);
  });
});
