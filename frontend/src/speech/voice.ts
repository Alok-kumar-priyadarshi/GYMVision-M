import { createSpeech } from "../api/speech";

const REPEAT_AFTER_MS = 5000;
const LONGEST_WAIT_MS = 10_000;

/** What the voice needs from outside. The tests replace it. */
export interface VoiceTools {
  load: (text: string) => Promise<Blob>;
  /** Plays the audio until it ends or `stop` is called. */
  play: (audio: Blob, stop: AbortSignal) => Promise<void>;
}

/**
 * Speaks one sentence at a time. Creating audio takes about a second, so
 * sentences are prepared before they are needed and kept in memory.
 */
export class Voice {
  isMuted = false;
  /** True if the Speech service does not work. Then there is only text. */
  hasFailed = false;

  private readonly audio = new Map<string, Blob>();
  private toLoad: string[] = [];
  private isLoading = false;
  private waiting: (() => void)[] = [];
  /** How many announcements are waiting. Corrections are not spoken meanwhile. */
  private announcements = 0;
  private lastAnnouncement = Promise.resolve();
  /** Changes when everything is stopped, so that old announcements are dropped. */
  private round = 0;
  private current: AbortController | null = null;
  private readonly lastSpoken = new Map<string, number>();

  constructor(private readonly tools: VoiceTools) {}

  /** Loads sentences in the background, in this order. */
  prepare(texts: string[]): void {
    this.hasFailed = false;
    this.toLoad.push(...texts.filter((t) => !this.audio.has(t) && !this.toLoad.includes(t)));
    if (!this.isLoading) void this.loadAll();
  }

  /** Speaks an important sentence, after the ones that were announced before. */
  announce(text: string): Promise<void> {
    if (this.isMuted) return Promise.resolve();
    const { round } = this;
    this.announcements += 1;
    this.lastAnnouncement = this.lastAnnouncement.then(async () => {
      if (round !== this.round) return;
      await this.waitUntilReady(text);
      if (round !== this.round) return;
      this.announcements -= 1;
      await this.play(text);
    });
    return this.lastAnnouncement;
  }

  /**
   * Speaks a correction only if that is possible right now, because late
   * advice is confusing. An urgent one interrupts another correction.
   */
  correct(text: string, isUrgent = false, now = Date.now()): boolean {
    if (this.isMuted || !this.audio.has(text) || this.announcements > 0) return false;
    if (now - (this.lastSpoken.get(text) ?? -Infinity) < REPEAT_AFTER_MS) return false;
    if (this.current && !isUrgent) return false;
    this.current?.abort();
    this.lastSpoken.set(text, now);
    void this.play(text);
    return true;
  }

  /** Stops speaking and forgets everything that was planned. */
  stop(): void {
    this.round += 1;
    this.announcements = 0;
    this.toLoad = [];
    this.current?.abort();
    this.notify();
  }

  setMuted(isMuted: boolean): void {
    this.isMuted = isMuted;
    if (isMuted) this.current?.abort();
  }

  private async waitUntilReady(text: string): Promise<void> {
    const { round } = this;
    this.moveToFront(text);
    const deadline = Date.now() + LONGEST_WAIT_MS;
    const mustWait = () => (!this.audio.has(text) || this.current) && !this.hasFailed;
    while (mustWait() && !this.isMuted && round === this.round && Date.now() < deadline) {
      await this.nextChange(deadline - Date.now());
    }
  }

  private async play(text: string): Promise<void> {
    const audio = this.audio.get(text);
    if (!audio || this.isMuted) return;
    const controller = new AbortController();
    this.current = controller;
    await this.tools.play(audio, controller.signal).catch(() => undefined);
    if (this.current === controller) this.current = null;
    this.notify();
  }

  private moveToFront(text: string): void {
    if (this.audio.has(text)) return;
    this.toLoad = [text, ...this.toLoad.filter((t) => t !== text)];
    if (!this.isLoading) void this.loadAll();
  }

  private async loadAll(): Promise<void> {
    this.isLoading = true;
    for (let text = this.toLoad.shift(); text !== undefined; text = this.toLoad.shift()) {
      try {
        if (!this.audio.has(text)) this.audio.set(text, await this.tools.load(text));
      } catch {
        this.hasFailed = true;
        this.toLoad = [];
      }
      this.notify();
    }
    this.isLoading = false;
  }

  private notify(): void {
    const waiting = this.waiting;
    this.waiting = [];
    waiting.forEach((wakeUp) => wakeUp());
  }

  private nextChange(timeout: number): Promise<void> {
    return new Promise((resolve) => {
      this.waiting.push(resolve);
      setTimeout(resolve, timeout);
    });
  }
}

function playInBrowser(audio: Blob, stop: AbortSignal): Promise<void> {
  const url = URL.createObjectURL(audio);
  const player = new Audio(url);
  return new Promise<void>((resolve, reject) => {
    player.onended = () => resolve();
    player.onerror = () => reject(new Error("The audio cannot be played"));
    stop.addEventListener("abort", () => {
      player.pause();
      resolve();
    });
    player.play().catch(reject);
  }).finally(() => URL.revokeObjectURL(url));
}

/** The whole app has one voice, so that two sentences never overlap. */
export const voice = new Voice({ load: createSpeech, play: playInBrowser });
