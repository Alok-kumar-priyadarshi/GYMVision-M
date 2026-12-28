from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import ARRAY, DateTime, ForeignKey, Index, Text, func, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Exercise(Base):
    __tablename__ = "exercises"

    id: Mapped[str] = mapped_column(primary_key=True)
    name: Mapped[str]
    category: Mapped[str]
    difficulty: Mapped[int]
    tracking: Mapped[str]
    high_impact: Mapped[bool]
    loaded_areas: Mapped[list[str]] = mapped_column(ARRAY(Text))


class Plan(Base):
    __tablename__ = "plans"
    __table_args__ = (Index("plans_user_idx", "user_id", text("created_at DESC")),)

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    user_id: Mapped[UUID]
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    items: Mapped[list["PlanItem"]] = relationship(
        order_by="PlanItem.day, PlanItem.position"
    )


class PlanItem(Base):
    __tablename__ = "plan_items"

    plan_id: Mapped[UUID] = mapped_column(
        ForeignKey(Plan.id, ondelete="CASCADE"), primary_key=True
    )
    day: Mapped[int] = mapped_column(primary_key=True)
    position: Mapped[int] = mapped_column(primary_key=True)
    exercise_id: Mapped[str] = mapped_column(ForeignKey(Exercise.id))
    sets: Mapped[int]
    target: Mapped[int]
    rest_seconds: Mapped[int]


class WorkoutSession(Base):
    __tablename__ = "sessions"
    __table_args__ = (Index("sessions_user_idx", "user_id", text("ended_at DESC")),)

    id: Mapped[UUID] = mapped_column(primary_key=True)
    user_id: Mapped[UUID]
    # Both are empty if the user did a single exercise and not the plan.
    plan_id: Mapped[UUID | None] = mapped_column(
        ForeignKey(Plan.id, ondelete="CASCADE")
    )
    day: Mapped[int | None]
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    ended_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    form_score: Mapped[int]
    sets: Mapped[list["SessionSet"]] = relationship(
        order_by="SessionSet.exercise_id, SessionSet.set_number"
    )


class SessionSet(Base):
    __tablename__ = "session_sets"

    session_id: Mapped[UUID] = mapped_column(
        ForeignKey(WorkoutSession.id, ondelete="CASCADE"), primary_key=True
    )
    exercise_id: Mapped[str] = mapped_column(ForeignKey(Exercise.id), primary_key=True)
    set_number: Mapped[int] = mapped_column(primary_key=True)
    target: Mapped[int]
    completed: Mapped[int]
    half_reps: Mapped[int]
    form_score: Mapped[int]
    corrections: Mapped[list[str]] = mapped_column(ARRAY(Text))
