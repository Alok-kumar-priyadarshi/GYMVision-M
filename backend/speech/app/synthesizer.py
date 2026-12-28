"""Turns text into speech with the Kokoro-82M model from Hugging Face.

The model runs on this computer. It is downloaded once (about 92 MB).
"""

import io
import json
from functools import cache, lru_cache
from pathlib import Path
from threading import Lock

import numpy as np
import onnxruntime as ort
import soundfile as sf
from huggingface_hub import hf_hub_download
from kokoro_onnx.tokenizer import Tokenizer

REPOSITORY = "onnx-community/Kokoro-82M-v1.0-ONNX"
REVISION = "1939ad2a8e416c0acfeecc08a694d14ef25f2231"
VOICE = "af_heart"
SAMPLE_RATE = 24_000
THREADS = 4  # leaves room for the body tracking on the same laptop
SENTENCES_IN_MEMORY = 500
SILENCE_LEVEL = 0.01
PADDING = SAMPLE_RATE // 25  # 0.04 seconds


class Kokoro:
    def __init__(self) -> None:
        options = ort.SessionOptions()
        options.intra_op_num_threads = THREADS
        self._model = ort.InferenceSession(
            _download("onnx/model_quantized.onnx"),
            options,
            providers=["CPUExecutionProvider"],
        )
        voice = np.fromfile(_download(f"voices/{VOICE}.bin"), np.float32)
        self._voice = voice.reshape(-1, 1, 256)
        tokenizer = Path(_download("tokenizer.json")).read_text(encoding="utf-8")
        self._token_ids = json.loads(tokenizer)["model"]["vocab"]
        self._phonemizer = Tokenizer()

    def speak(self, text: str) -> np.ndarray:
        sounds = self._phonemizer.phonemize(text, "en-us")
        tokens = [self._token_ids[s] for s in sounds if s in self._token_ids]
        inputs = {
            "input_ids": np.array([[0, *tokens, 0]], np.int64),
            "style": self._voice[len(tokens)],
            "speed": np.ones(1, np.float32),
        }
        return self._model.run(None, inputs)[0].squeeze()


# The model creates one sentence at a time.
_lock = Lock()


@lru_cache(maxsize=SENTENCES_IN_MEMORY)
def create_mp3(text: str) -> bytes:
    """Creates the audio. A sentence that was created before comes from memory."""
    with _lock:
        audio = _remove_silence(_load_model().speak(text))
    file = io.BytesIO()
    sf.write(file, audio, SAMPLE_RATE, format="MP3")
    return file.getvalue()


@cache
def _load_model() -> Kokoro:
    return Kokoro()


def _download(filename: str) -> str:
    return hf_hub_download(REPOSITORY, filename, revision=REVISION)


def _remove_silence(audio: np.ndarray) -> np.ndarray:
    """Cuts the silence at both ends, so that a correction starts at once."""
    loud = np.flatnonzero(np.abs(audio) > SILENCE_LEVEL)
    if loud.size == 0:
        raise RuntimeError("The model created only silence")
    return audio[max(loud[0] - PADDING, 0) : loud[-1] + PADDING]


if __name__ == "__main__":
    # `python -m app.synthesizer` downloads the model before the first workout.
    create_mp3("Hello.")
    print("The speech model is ready.")
