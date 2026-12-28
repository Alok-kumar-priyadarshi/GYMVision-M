from datetime import datetime
from typing import Annotated, Self
from uuid import UUID

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, model_validator

CorrectionCode = Annotated[str, Field(pattern=r"^[a-z_]{1,40}$")]


class FromDatabase(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class ExerciseOut(FromDatabase):
    id: str
    name: str
    category: str
    difficulty: int
    tracking: str
    high_impact: bool
    loaded_areas: list[str]


class PlanItemOut(FromDatabase):
    exercise_id: str
    sets: int
    target: int
    rest_seconds: int


class PlanDayOut(BaseModel):
    day: int
    items: list[PlanItemOut]


class PlanOut(BaseModel):
    id: UUID
    created_at: datetime
    next_day: int
    days: list[PlanDayOut]


class SetData(FromDatabase):
    exercise_id: str
    set_number: int = Field(ge=1, le=3)
    target: int = Field(ge=1, le=600)
    completed: int = Field(ge=0, le=600)
    half_reps: int = Field(ge=0, le=600)
    form_score: int = Field(ge=0, le=100)
    corrections: list[CorrectionCode] = Field(max_length=10)


class SessionIn(BaseModel):
    id: UUID
    # Both are empty if the user did a single exercise and not the plan.
    plan_id: UUID | None = None
    day: int | None = Field(default=None, ge=1, le=6)
    started_at: AwareDatetime
    ended_at: AwareDatetime
    sets: list[SetData] = Field(min_length=1, max_length=30)

    @model_validator(mode="after")
    def check(self) -> Self:
        if (self.plan_id is None) != (self.day is None):
            raise ValueError("plan_id and day belong together")
        if self.ended_at < self.started_at:
            raise ValueError("ended_at is before started_at")
        if len({(s.exercise_id, s.set_number) for s in self.sets}) < len(self.sets):
            raise ValueError("The same set appears twice")
        return self


class SessionSummaryOut(FromDatabase):
    id: UUID
    started_at: datetime
    ended_at: datetime
    form_score: int


class SessionOut(SessionSummaryOut):
    plan_id: UUID | None
    day: int | None
    sets: list[SetData]
