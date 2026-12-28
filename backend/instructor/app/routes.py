from fastapi import APIRouter

from app import service
from app.database import Db
from app.schemas import FeedbackIn, FeedbackOut
from app.security import User

router = APIRouter()


@router.post("/feedback")
def get_or_create_feedback(data: FeedbackIn, user: User, db: Db) -> FeedbackOut:
    feedback = service.get_or_create_feedback(db, user, data.session_id)
    return FeedbackOut.model_validate(feedback)


@router.delete("/feedback", status_code=204)
def delete_feedback(user: User, db: Db) -> None:
    service.delete_feedback(db, user.id)
