"""Turns text into speech with the Kitten TTS Nano model from Hugging Face.

The model runs inside this service. It is downloaded once (about 28 MB).
"""

import io
import os
import re
import tempfile
from functools import cache, lru_cache
from threading import Lock

import numpy as np
import onnxruntime as ort
import soundfile as sf
from kokoro_onnx.tokenizer import Tokenizer

# The model is kept in the temporary folder, because Vercel can write only there.
# Hugging Face reads this setting during the import.
os.environ["HF_HOME"] = os.path.join(tempfile.gettempdir(), "huggingface")

from huggingface_hub import hf_hub_download

REPOSITORY = "KittenML/kitten-tts-nano-0.8-int8"
REVISION = "84781d74e29ee25217551556398b42f80593a813"
VOICE = "expr-voice-3-f"
SPEED = 0.8  # recommended for this voice
SAMPLE_RATE = 24_000
THREADS = 1  # Vercel has one processor, and more threads would block each other
SENTENCES_IN_MEMORY = 500
SILENCE_LEVEL = 0.01
PADDING = SAMPLE_RATE // 25  # 0.04 seconds


class KittenTTS:
    def __init__(self) -> None:
        options = ort.SessionOptions()
        options.intra_op_num_threads = THREADS
        self._model = ort.InferenceSession(
            _download("kitten_tts_nano_v0_8.onnx"),
            options,
            providers=["CPUExecutionProvider"],
        )
        self._voice = np.load(_download("voices.npz"))[VOICE]
        # Kitten TTS numbers the sounds in the same way as the Kokoro model.
        self._tokenizer = Tokenizer()

    def speak(self, text: str) -> np.ndarray:
        sounds = self._tokenizer.phonemize(text, "en-us")
        # Without a space before the punctuation, the model swallows the last sound.
        sounds = re.sub(r"([.,;:!?])", r" \1", sounds)
        tokens = self._tokenizer.tokenize(sounds)
        inputs = {
            "input_ids": np.array([[0, *tokens, 0]], np.int64),
            "style": self._voice[[len(text)]],  # a row for every text length
            "speed": np.array([SPEED], np.float32),
        }
        return self._model.run(["waveform"], inputs)[0]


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
def _load_model() -> KittenTTS:
    return KittenTTS()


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
