import json
from types import SimpleNamespace
from uuid import uuid4

import httpx2
import pytest

from app import coach
from app.config import settings

SESSION_ID = str(uuid4())
SESSION = {
    "id": SESSION_ID,
    "plan_id": str(uuid4()),
    "form_score": 81,
    "sets": [
        {
            "exercise_id": "calf_raise",
            "set_number": 1,
            "target": 12,
            "completed": 12,
            "half_reps": 0,
            "form_score": 75,
            "corrections": ["straight_knees"],
        }
    ],
}
AI_TEXT = {"summary": "Great job today!", "tips": ["Keep your knees straight."]}


@pytest.fixture
def outside(monkeypatch):
    """Replaces the Workout service and Groq."""

    fake = SimpleNamespace(
        session_status=200,
        groq_status=200,
        groq_text=json.dumps(AI_TEXT),
        groq_requests=[],
    )

    def get(url, headers, timeout):
        return httpx2.Response(
            fake.session_status, json=SESSION, request=httpx2.Request("GET", url)
        )

    def post(url, headers, json, timeout):
        fake.groq_requests.append(json)
        body = {"choices": [{"message": {"content": fake.groq_text}}]}
        return httpx2.Response(
            fake.groq_status, json=body, request=httpx2.Request("POST", url)
        )

    monkeypatch.setattr("app.service.httpx2.get", get)
    monkeypatch.setattr("app.coach.httpx2.post", post)
    monkeypatch.setattr(settings, "groq_api_key", "a-key")
    return fake


def ask(client, user):
    return client.post("/feedback", json={"session_id": SESSION_ID}, headers=user)


def test_ai_feedback_is_created_once(client, user, outside):
    first, second = ask(client, user), ask(client, user)
    assert first.status_code == 200
    assert first.json() == {"session_id": SESSION_ID, "source": "ai"} | AI_TEXT
    assert second.json() == first.json()
    assert len(outside.groq_requests) == 1


def test_groq_gets_no_ids(client, user, outside):
    ask(client, user)
    sent = json.dumps(outside.groq_requests)
    assert "calf raise" in sent
    assert SESSION_ID not in sent
    assert SESSION["plan_id"] not in sent


@pytest.mark.parametrize(
    "change",
    [
        {"groq_status": 429},
        {"groq_status": 500},
        {"groq_text": "not json"},
        {"groq_text": '{"summary": "x"}'},
        {"groq_text": json.dumps(AI_TEXT | {"summary": "x" * 201})},
        {"groq_text": None},
    ],
)
def test_the_template_is_used_when_the_ai_fails(client, user, outside, change):
    for name, value in change.items():
        setattr(outside, name, value)
    answer = ask(client, user)
    assert answer.status_code == 200
    assert answer.json()["source"] == "template"


def test_a_slow_ai_and_a_missing_key_use_the_template(monkeypatch, outside):
    def too_slow(*args, **kwargs):
        raise httpx2.ReadTimeout("slow")

    monkeypatch.setattr("app.coach.httpx2.post", too_slow)
    assert coach.write_with_ai(SESSION) is None
    monkeypatch.setattr(settings, "groq_api_key", "")
    assert coach.write_with_ai(SESSION) is None


@pytest.mark.parametrize("score", [0, 49, 50, 79, 80, 100])
@pytest.mark.parametrize("half_reps", [0, 3])
def test_the_template_fits_every_score(score, half_reps):
    one_set = SESSION["sets"][0] | {"form_score": score, "half_reps": half_reps}
    text = coach.write_template(SESSION | {"form_score": score, "sets": [one_set]})
    assert str(score) in text.summary


def test_unknown_session_and_broken_workout_service(client, user, outside):
    outside.session_status = 404
    assert ask(client, user).status_code == 404
    outside.session_status = 503
    assert ask(client, user).status_code == 503


def test_users_do_not_see_the_feedback_of_others(client, new_user, outside):
    sam, kim = new_user(), new_user()
    ask(client, sam)
    outside.session_status = 404  # Workout does not know this session for Kim
    assert ask(client, kim).status_code == 404
    client.delete("/feedback", headers=kim)
    assert ask(client, sam).status_code == 200


def test_delete(client, user, outside):
    ask(client, user)
    assert client.delete("/feedback", headers=user).status_code == 204
    outside.session_status = 404
    assert ask(client, user).status_code == 404


def test_login_is_needed(client):
    assert ask(client, {}).status_code == 401
