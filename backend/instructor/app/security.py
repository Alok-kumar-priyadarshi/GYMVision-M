from typing import Annotated
from uuid import UUID

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel

from app.config import settings

bearer = HTTPBearer(auto_error=False)


class CurrentUser(BaseModel):
    id: UUID
    token: str


def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
) -> CurrentUser:
    """Checks the login token. Every service does this without calling Auth."""
    if credentials is None:
        raise HTTPException(401, "Please log in")
    token = credentials.credentials
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret,
            algorithms=["HS256"],
            options={"require": ["sub", "exp"]},
        )
        return CurrentUser(id=UUID(payload["sub"]), token=token)
    except (jwt.InvalidTokenError, ValueError):
        raise HTTPException(401, "Please log in again") from None


User = Annotated[CurrentUser, Depends(get_current_user)]
