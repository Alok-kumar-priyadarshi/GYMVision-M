from uuid import UUID

import httpx2
from fastapi import HTTPException
from sqlalchemy import delete
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app import coach
from app.config import settings
from app.models import Feedback
from app.security import CurrentUser


def get_or_create_feedback(
    db: Session, user: CurrentUser, session_id: UUID
) -> Feedback:
    feedback = db.get(Feedback, session_id)
    if feedback is not None and feedback.user_id == user.id:
        return feedback

    # Workout answers 404 if the session does not exist or is not the user's.
    session = _load_session(session_id, user.token)
    text = coach.write_with_ai(session)
    source = "ai" if text else "template"
    text = text or coach.write_template(session)

    # If the same request came twice, the first saved feedback stays.
    db.execute(
        insert(Feedback)
        .values(
            session_id=session_id, user_id=user.id, source=source, **text.model_dump()
        )
        .on_conflict_do_nothing()
    )
    db.commit()
    return db.get_one(Feedback, session_id)


def delete_feedback(db: Session, user_id: UUID) -> None:
    db.execute(delete(Feedback).where(Feedback.user_id == user_id))
    db.commit()


def _load_session(session_id: UUID, token: str) -> dict:
    try:
        response = httpx2.get(
            f"{settings.workout_url}/sessions/{session_id}",
            headers={"Authorization": f"Bearer {token}"},
            timeout=10,
        )
        if response.status_code == 404:
            raise HTTPException(404, "Workout not found")
        response.raise_for_status()
        return response.json()
    except httpx2.HTTPError:
        raise HTTPException(503, "The Workout service does not answer") from None
