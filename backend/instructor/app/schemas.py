from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

Tip = Annotated[str, Field(min_length=1, max_length=200)]


class FeedbackIn(BaseModel):
    session_id: UUID


class FeedbackText(BaseModel):
    """What the AI model or the template writes."""

    summary: str = Field(min_length=1, max_length=200)
    tips: list[Tip] = Field(min_length=1, max_length=3)


class FeedbackOut(FeedbackText):
    model_config = ConfigDict(from_attributes=True)

    session_id: UUID
    source: Literal["ai", "template"]
