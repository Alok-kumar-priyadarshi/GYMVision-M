/** Opens the camera. The video is only shown on this page and never sent. */
export async function openCamera(video: HTMLVideoElement): Promise<MediaStream> {
  if (!navigator.mediaDevices) {
    throw new Error(
      "This browser cannot use the camera. Please open the app on localhost or https.",
    );
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false,
    });
    video.srcObject = stream;
    await video.play();
    return stream;
  } catch (error) {
    throw new Error(cameraErrorText(error), { cause: error });
  }
}

export function closeCamera(stream: MediaStream | null): void {
  stream?.getTracks().forEach((track) => track.stop());
}

function cameraErrorText(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError") {
    return "GYMVision needs your camera. Please allow it in the address bar and try again.";
  }
  if (name === "NotFoundError") return "No camera was found on this laptop.";
  if (name === "NotReadableError") return "Another program is using the camera. Please close it.";
  return "The camera could not be started. Please try again.";
}
