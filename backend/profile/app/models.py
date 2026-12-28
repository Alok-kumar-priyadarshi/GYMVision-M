from datetime import date, datetime
from decimal import Decimal
from uuid import UUID

from sqlalchemy import ARRAY, DateTime, Numeric, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Profile(Base):
    __tablename__ = "profiles"

    user_id: Mapped[UUID] = mapped_column(primary_key=True)
    date_of_birth: Mapped[date]
    sex: Mapped[str]
    height_cm: Mapped[int]
    weight_kg: Mapped[Decimal] = mapped_column(Numeric(4, 1))
    goal: Mapped[str]
    fitness_level: Mapped[str]
    days_per_week: Mapped[int]
    minutes_per_workout: Mapped[int]
    avoid_areas: Mapped[list[str]] = mapped_column(ARRAY(Text))
    health_confirmed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
