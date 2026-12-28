import { FilesetResolver, PoseLandmarker } from "@mediapipe/tasks-vision";

import type { Picture } from "./pictureCheck";

const MODEL_FOLDER = "/mediapipe";
/** A tiny copy of the picture is enough to measure its brightness. */
const TINY_WIDTH = 32;
const TINY_HEIGHT = 18;

let loading: Promise<Detector> | null = null;

/** Loads the pose model once. The files come from our own website. */
export function loadDetector(): Promise<Detector> {
  loading ??= createLandmarker().then((landmarker) => new Detector(landmarker));
  loading.catch(() => (loading = null));
  return loading;
}

async function createLandmarker(): Promise<PoseLandmarker> {
  const files = await FilesetResolver.forVisionTasks(MODEL_FOLDER);
  const create = (delegate: "GPU" | "CPU") =>
    PoseLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: `${MODEL_FOLDER}/pose_landmarker_full.task`, delegate },
      runningMode: "VIDEO",
      numPoses: 2,
    });
  return create("GPU").catch(() => create("CPU"));
}

/** Finds people in a camera picture. Everything happens inside the browser. */
export class Detector {
  private readonly tiny: CanvasRenderingContext2D;

  constructor(private readonly landmarker: PoseLandmarker) {
    const canvas = document.createElement("canvas");
    canvas.width = TINY_WIDTH;
    canvas.height = TINY_HEIGHT;
    this.tiny = canvas.getContext("2d", { willReadFrequently: true })!;
  }

  detect(video: HTMLVideoElement, time: number): Picture {
    const { videoWidth: width, videoHeight: height } = video;
    const { landmarks } = this.landmarker.detectForVideo(video, time);
    // MediaPipe returns 0 to 1. Angles are only right in pixels.
    const poses = landmarks.map((points) =>
      points.map((p) => ({ x: p.x * width, y: p.y * height, visibility: p.visibility })),
    );
    return { poses, brightness: this.measureBrightness(video), width, height };
  }

  private measureBrightness(video: HTMLVideoElement): number {
    this.tiny.drawImage(video, 0, 0, TINY_WIDTH, TINY_HEIGHT);
    const { data } = this.tiny.getImageData(0, 0, TINY_WIDTH, TINY_HEIGHT);
    let sum = 0;
    // Four numbers for each pixel: red, green, blue and transparency.
    for (let i = 0; i < data.length; i += 4) {
      sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    }
    return sum / (TINY_WIDTH * TINY_HEIGHT);
  }
}
