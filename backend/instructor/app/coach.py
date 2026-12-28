"""Writes the feedback for a workout: with AI, or with a ready-made text."""

import json
import logging

import httpx2
from pydantic import ValidationError

from app.config import settings
from app.schemas import FeedbackText

logger = logging.getLogger(__name__)

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
INSTRUCTIONS = """You are a friendly fitness coach. You get the numbers of one workout.
Write in simple English and speak to the user directly.
- summary: one or two sentences, at most 180 characters.
- tips: one to three short tips about the exercises with the lowest form score, \
each at most 120 characters.
Talk only about these exercises. Give no medical or diet advice and do not mention \
body weight. form_score goes from 0 (bad) to 100 (perfect)."""

ANSWER_FORMAT = {
    "type": "json_schema",
    "json_schema": {
        "name": "feedback",
        "strict": True,
        "schema": {
            "type": "object",
            "properties": {
                "summary": {"type": "string"},
                "tips": {"type": "array", "items": {"type": "string"}},
            },
            "required": ["summary", "tips"],
            "additionalProperties": False,
        },
    },
}


def write_with_ai(session: dict) -> FeedbackText | None:
    """Returns None if the AI cannot be used for any reason."""
    if not settings.groq_api_key:
        return None
    try:
        response = httpx2.post(
            GROQ_URL,
            headers={"Authorization": f"Bearer {settings.groq_api_key}"},
            json={
                "model": settings.groq_model,
                "messages": [
                    {"role": "system", "content": INSTRUCTIONS},
                    {"role": "user", "content": json.dumps(_numbers_only(session))},
                ],
                "response_format": ANSWER_FORMAT,
            },
            timeout=10,
        )
        response.raise_for_status()
        content = response.json()["choices"][0]["message"]["content"]
        return FeedbackText.model_validate_json(content)
    except (httpx2.HTTPError, KeyError, IndexError, TypeError, ValueError) as error:
        # A ValidationError is a ValueError. Its text could contain the AI answer.
        reason = type(error).__name__ if isinstance(error, ValidationError) else error
        logger.warning("No AI feedback: %s", reason)
        return None


def write_template(session: dict) -> FeedbackText:
    score = session["form_score"]
    if score >= 80:
        summary = f"Well done! Your form was very good, with a score of {score}."
    elif score >= 50:
        summary = (
            f"Good work! Your form score was {score}. A few details can be better."
        )
    else:
        summary = f"You did it! Your form score was {score}. Go slower next time."

    weakest = min(session["sets"], key=lambda s: s["form_score"])
    name = _readable(weakest["exercise_id"])
    if weakest["form_score"] >= 80:
        tip = "Keep the same calm speed in your next workout."
    elif weakest["half_reps"] > 0:
        tip = f"Use the full movement in every rep of the {name}."
    else:
        tip = f"Take your time with the {name} and watch the red lines."
    return FeedbackText(summary=summary, tips=[tip])


def _numbers_only(session: dict) -> dict:
    """Groq gets exercise names and numbers, never IDs or personal details."""
    return {
        "form_score": session["form_score"],
        "sets": [
            {
                "exercise": _readable(s["exercise_id"]),
                "target": s["target"],
                "completed": s["completed"],
                "half_reps": s["half_reps"],
                "form_score": s["form_score"],
                "corrections": [_readable(code) for code in s["corrections"]],
            }
            for s in session["sets"]
        ],
    }


def _readable(code: str) -> str:
    return code.replace("_", " ")
