from datetime import UTC, date, datetime
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models import Profile
from app.schemas import ProfileIn, ProfileOut, age_on

LOWEST_HEALTHY_BMI = 18.5


def get_profile(db: Session, user_id: UUID) -> ProfileOut:
    profile = db.get(Profile, user_id)
    if profile is None:
        raise HTTPException(404, "No profile yet")
    return _present(profile)


def save_profile(db: Session, user_id: UUID, data: ProfileIn) -> ProfileOut:
    bmi = _bmi(data.weight_kg, data.height_cm)
    if data.goal == "lose_weight" and bmi < LOWEST_HEALTHY_BMI:
        raise HTTPException(
            400, "Losing weight is not advised for you. Please choose another goal"
        )
    values = data.model_dump(exclude={"health_confirmed"})
    values["weight_kg"] = round(data.weight_kg, 1)  # Like in the database.
    values["avoid_areas"] = sorted(set(data.avoid_areas))
    profile = db.merge(
        Profile(user_id=user_id, health_confirmed_at=datetime.now(UTC), **values)
    )
    db.commit()
    return _present(profile)


def delete_profile(db: Session, user_id: UUID) -> None:
    profile = db.get(Profile, user_id)
    if profile is not None:
        db.delete(profile)
        db.commit()


def _bmi(weight_kg: float, height_cm: int) -> float:
    return weight_kg / (height_cm / 100) ** 2


def _present(profile: Profile) -> ProfileOut:
    weight = float(profile.weight_kg)
    return ProfileOut(
        date_of_birth=profile.date_of_birth,
        sex=profile.sex,
        height_cm=profile.height_cm,
        weight_kg=weight,
        goal=profile.goal,
        fitness_level=profile.fitness_level,
        days_per_week=profile.days_per_week,
        minutes_per_workout=profile.minutes_per_workout,
        avoid_areas=profile.avoid_areas,
        health_confirmed=True,
        age=age_on(date.today(), profile.date_of_birth),
        bmi=round(_bmi(weight, profile.height_cm), 1),
    )
