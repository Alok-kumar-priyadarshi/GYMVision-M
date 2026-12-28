import { send } from "./client";

export async function createSpeech(text: string): Promise<Blob> {
  const response = await send("speech", "POST", "/speech", { text });
  return response.blob();
}
