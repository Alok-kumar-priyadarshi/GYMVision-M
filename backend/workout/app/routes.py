from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Query, Response

from app import service
from app.database import Db
from app.schemas import (
    ExerciseOut,
    PlanOut,
    SessionIn,
    SessionOut,
    SessionSummaryOut,
)
from app.security import User

router = APIRouter()


@router.get("/exercises")
def list_exercises(user: User, db: Db) -> list[ExerciseOut]:
    return [ExerciseOut.model_validate(e) for e in service.list_exercises(db)]


@router.post("/plans", status_code=201)
def create_plan(user: User, db: Db) -> PlanOut:
    return service.new_plan(db, user)


@router.get("/plans/current")
def current_plan(user: User, db: Db) -> PlanOut:
    return service.current_plan(db, user.id)


@router.post("/sessions", status_code=201)
def save_session(data: SessionIn, user: User, db: Db, response: Response) -> SessionOut:
    session, is_new = service.save_session(db, user.id, data)
    if not is_new:
        response.status_code = 200
    return SessionOut.model_validate(session)


@router.get("/sessions")
def list_sessions(
    user: User,
    db: Db,
    limit: Annotated[int, Query(ge=1, le=50)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> list[SessionSummaryOut]:
    sessions = service.list_sessions(db, user.id, limit, offset)
    return [SessionSummaryOut.model_validate(s) for s in sessions]


@router.get("/sessions/{session_id}")
def get_session(session_id: UUID, user: User, db: Db) -> SessionOut:
    return SessionOut.model_validate(service.get_session(db, user.id, session_id))


@router.delete("/workout-data", status_code=204)
def delete_workout_data(user: User, db: Db) -> None:
    service.delete_workout_data(db, user.id)
