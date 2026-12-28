import logging
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, StringConstraints

from app.security import get_current_user
from app.synthesizer import create_mp3

logger = logging.getLogger(__name__)
router = APIRouter()


class SpeechIn(BaseModel):
    # At least one letter or digit, otherwise there is nothing to say.
    text: Annotated[
        str,
        StringConstraints(
            strip_whitespace=True, min_length=1, max_length=200, pattern=r"[A-Za-z0-9]"
        ),
    ]


@router.post(
    "/speech",
    dependencies=[Depends(get_current_user)],
    response_class=Response,
    responses={200: {"content": {"audio/mpeg": {}}}},
)
def create_speech(data: SpeechIn) -> Response:
    try:
        audio = create_mp3(data.text)
    except Exception:
        # Any problem with the model: the app then shows only the text.
        logger.exception("The speech model failed")
        raise HTTPException(503, "Speech is not available") from None
    return Response(audio, media_type="audio/mpeg")
