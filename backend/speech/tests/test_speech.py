import io
from datetime import UTC, datetime, timedelta
from uuid import uuid4

import jwt
import pytest
import soundfile as sf
from fastapi.testclient import TestClient

from app import synthesizer
from app.config import settings
from app.main import app

client = TestClient(app)


@pytest.fixture
def user():
    payload = {"sub": str(uuid4()), "exp": datetime.now(UTC) + timedelta(hours=1)}
    token = jwt.encode(payload, settings.jwt_secret, "HS256")
    return {"Authorization": f"Bearer {token}"}


def speak(user, text):
    return client.post("/speech", json={"text": text}, headers=user)


def test_the_real_model_creates_audio(user):
    answer = speak(user, "Move your left leg towards your hip.")
    assert answer.status_code == 200
    assert answer.headers["content-type"] == "audio/mpeg"
    audio, rate = sf.read(io.BytesIO(answer.content))
    assert 1 < len(audio) / rate < 5
    assert abs(audio).max() > 0.1


def test_the_longest_text_works(user):
    assert speak(user, "Lift your hips. " * 12).status_code == 200


def test_a_sentence_is_created_once(user):
    synthesizer.create_mp3.cache_clear()
    first, second = speak(user, " Go lower. "), speak(user, "Go lower.")
    assert first.content == second.content
    assert synthesizer.create_mp3.cache_info().misses == 1


@pytest.mark.parametrize("text", ["", "   ", "...", "a" * 201])
def test_wrong_text_is_rejected(user, text):
    assert speak(user, text).status_code == 422


def test_login_is_needed():
    assert speak({}, "Hello").status_code == 401


def test_a_broken_model_gives_503(user, monkeypatch):
    def broken(text):
        raise RuntimeError("broken")

    monkeypatch.setattr("app.routes.create_mp3", broken)
    assert speak(user, "Hello").status_code == 503
