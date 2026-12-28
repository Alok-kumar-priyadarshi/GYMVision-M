// Puts the pose model into public/, so that it comes from our own address.
// Runs after `npm install`.
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task";
const MODEL_SHA256 = "5134a3aad27a58b93da0088d431f366da362b44e3ccfbe3462b3827a839011b1";
const TARGET = "public/mediapipe";

await mkdir(TARGET, { recursive: true });
for (const file of ["vision_wasm_internal.js", "vision_wasm_internal.wasm"]) {
  await copyFile(`node_modules/@mediapipe/tasks-vision/wasm/${file}`, `${TARGET}/${file}`);
}

const modelFile = `${TARGET}/pose_landmarker_full.task`;
const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const existing = await readFile(modelFile).catch(() => null);
if (!existing || sha256(existing) !== MODEL_SHA256) {
  const response = await fetch(MODEL_URL);
  if (!response.ok) throw new Error(`Could not download the pose model: ${response.status}`);
  const model = Buffer.from(await response.arrayBuffer());
  if (sha256(model) !== MODEL_SHA256)
    throw new Error("The pose model file is not the expected one");
  await writeFile(modelFile, model);
}
console.log("The pose model is ready.");
