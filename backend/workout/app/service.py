from itertools import groupby
from uuid import UUID

import httpx2
from fastapi import HTTPException
from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.config import settings
from app.models import Exercise, Plan, PlanItem, SessionSet, WorkoutSession
from app.plan_rules import ExerciseInfo, PlanNotPossible, ProfileInfo, create_plan
from app.schemas import PlanDayOut, PlanItemOut, PlanOut, SessionIn
from app.security import CurrentUser


def list_exercises(db: Session) -> list[Exercise]:
    return list(db.scalars(select(Exercise).order_by(Exercise.name)))


def new_plan(db: Session, user: CurrentUser) -> PlanOut:
    profile = _load_profile(user.token)
    exercises = [
        ExerciseInfo(
            id=e.id,
            category=e.category,
            difficulty=e.difficulty,
            tracking=e.tracking,
            high_impact=e.high_impact,
            loaded_areas=frozenset(e.loaded_areas),
        )
        for e in list_exercises(db)
    ]
    try:
        days = create_plan(profile, exercises)
    except PlanNotPossible:
        raise HTTPException(
            400, "Too many body areas to avoid. Please remove one in your profile"
        ) from None

    plan = Plan(user_id=user.id)
    plan.items = [
        PlanItem(
            day=day,
            position=position,
            exercise_id=item.exercise_id,
            sets=item.sets,
            target=item.target,
            rest_seconds=item.rest_seconds,
        )
        for day, items in enumerate(days, start=1)
        for position, item in enumerate(items, start=1)
    ]
    db.add(plan)
    db.commit()
    return _present_plan(plan, last_day=None)


def current_plan(db: Session, user_id: UUID) -> PlanOut:
    plan = db.scalar(
        select(Plan)
        .where(Plan.user_id == user_id)
        .order_by(Plan.created_at.desc())
        .limit(1)
        .options(selectinload(Plan.items))
    )
    if plan is None:
        raise HTTPException(404, "No plan yet")
    last_day = db.scalar(
        select(WorkoutSession.day)
        .where(WorkoutSession.plan_id == plan.id)
        .order_by(WorkoutSession.ended_at.desc())
        .limit(1)
    )
    return _present_plan(plan, last_day)


def save_session(
    db: Session, user_id: UUID, data: SessionIn
) -> tuple[WorkoutSession, bool]:
    """Returns the session, and whether it is new."""
    saved = db.get(WorkoutSession, data.id)
    if saved is not None:
        return _own_session(saved, user_id), False

    if not {s.exercise_id for s in data.sets} <= _possible_exercises(db, user_id, data):
        raise HTTPException(
            422, "An exercise is unknown or not in this day of the plan"
        )

    session = WorkoutSession(
        id=data.id,
        user_id=user_id,
        plan_id=data.plan_id,
        day=data.day,
        started_at=data.started_at,
        ended_at=data.ended_at,
        form_score=_average([s.form_score for s in data.sets]),
        sets=[SessionSet(**s.model_dump()) for s in data.sets],
    )
    db.add(session)
    try:
        db.commit()
    except IntegrityError:
        # The same session was saved by a second request at the same moment.
        db.rollback()
        return _own_session(db.get_one(WorkoutSession, data.id), user_id), False
    db.expire(session)  # Read again, so it looks the same as in later requests.
    return session, True


def list_sessions(
    db: Session, user_id: UUID, limit: int, offset: int
) -> list[WorkoutSession]:
    query = (
        select(WorkoutSession)
        .where(WorkoutSession.user_id == user_id)
        .order_by(WorkoutSession.ended_at.desc(), WorkoutSession.id)
        .limit(limit)
        .offset(offset)
    )
    return list(db.scalars(query))


def get_session(db: Session, user_id: UUID, session_id: UUID) -> WorkoutSession:
    session = db.get(WorkoutSession, session_id)
    if session is None or session.user_id != user_id:
        raise HTTPException(404, "Workout not found")
    return session


def delete_workout_data(db: Session, user_id: UUID) -> None:
    # Sets are deleted together with their session, and items with their plan.
    db.execute(delete(WorkoutSession).where(WorkoutSession.user_id == user_id))
    db.execute(delete(Plan).where(Plan.user_id == user_id))
    db.commit()


def _possible_exercises(db: Session, user_id: UUID, data: SessionIn) -> set[str]:
    """The exercises of this day of the plan, or all if it is not for a plan."""
    if data.plan_id is None:
        return set(db.scalars(select(Exercise.id)))
    plan = db.get(Plan, data.plan_id, options=[selectinload(Plan.items)])
    if plan is None or plan.user_id != user_id:
        raise HTTPException(404, "Plan not found")
    return {i.exercise_id for i in plan.items if i.day == data.day}


def _own_session(session: WorkoutSession, user_id: UUID) -> WorkoutSession:
    if session.user_id != user_id:
        raise HTTPException(409, "This session ID is already used")
    return session


def _average(scores: list[int]) -> int:
    """The average, rounded to a whole number. Halves are rounded up."""
    return (2 * sum(scores) + len(scores)) // (2 * len(scores))


def _present_plan(plan: Plan, last_day: int | None) -> PlanOut:
    days = [
        PlanDayOut(day=day, items=[PlanItemOut.model_validate(i) for i in items])
        for day, items in groupby(plan.items, key=lambda i: i.day)
    ]
    return PlanOut(
        id=plan.id,
        created_at=plan.created_at,
        next_day=1 if last_day is None else last_day % len(days) + 1,
        days=days,
    )


def _load_profile(token: str) -> ProfileInfo:
    try:
        response = httpx2.get(
            f"{settings.profile_url}/profile",
            headers={"Authorization": f"Bearer {token}"},
            timeout=10,
        )
        if response.status_code == 404:
            raise HTTPException(404, "Please fill in your profile first")
        response.raise_for_status()
    except httpx2.HTTPError:
        raise HTTPException(503, "The Profile service does not answer") from None
    profile = response.json()
    return ProfileInfo(
        goal=profile["goal"],
        fitness_level=profile["fitness_level"],
        days_per_week=profile["days_per_week"],
        minutes_per_workout=profile["minutes_per_workout"],
        avoid_areas=frozenset(profile["avoid_areas"]),
        age=profile["age"],
        bmi=profile["bmi"],
    )
