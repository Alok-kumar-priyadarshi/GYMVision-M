from datetime import date
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, Field

MIN_AGE = 18
MAX_AGE = 100

Area = Literal["neck", "shoulder", "elbow", "wrist", "back", "hip", "knee", "ankle"]


def age_on(day: date, date_of_birth: date) -> int:
    had_birthday = (day.month, day.day) >= (date_of_birth.month, date_of_birth.day)
    return day.year - date_of_birth.year - (not had_birthday)


def check_age(date_of_birth: date) -> date:
    if not MIN_AGE <= age_on(date.today(), date_of_birth) <= MAX_AGE:
        raise ValueError(f"You must be {MIN_AGE} to {MAX_AGE} years old")
    return date_of_birth


class ProfileIn(BaseModel):
    date_of_birth: Annotated[date, AfterValidator(check_age)]
    sex: Literal["female", "male", "other"]
    height_cm: int = Field(ge=100, le=250)
    weight_kg: float = Field(ge=30, le=300)
    goal: Literal["lose_weight", "gain_weight", "stay_fit"]
    fitness_level: Literal["beginner", "intermediate", "advanced"]
    days_per_week: int = Field(ge=2, le=6)
    minutes_per_workout: Literal[15, 30, 45]
    avoid_areas: list[Area] = Field(max_length=8)
    health_confirmed: Literal[True]


class ProfileOut(ProfileIn):
    # Saved profiles were checked before, so the age is not checked again.
    date_of_birth: date
    age: int
    bmi: float
