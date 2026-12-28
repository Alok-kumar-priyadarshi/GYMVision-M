from datetime import UTC, datetime, timedelta
from uuid import UUID

import httpx2
import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import HTTPException
from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import settings
from app.models import UserAccount
from app.schemas import LoginOut, UserOut
from app.security import CurrentUser

TOKEN_LIFETIME = timedelta(hours=24)
MAX_FAILED_LOGINS = 5
LOCK_TIME = timedelta(minutes=15)

hasher = PasswordHasher()
# Checked when the email is unknown, so both cases take the same time.
UNKNOWN_USER_HASH = hasher.hash("no user has this password")


def register(db: Session, email: str, password: str) -> LoginOut:
    account = UserAccount(email=email, password_hash=hasher.hash(password))
    db.add(account)
    try:
        db.commit()
    except IntegrityError:
        raise HTTPException(409, "This email is already used") from None
    return _login_response(account)


def login(db: Session, email: str, password: str) -> LoginOut:
    # The row is locked, so parallel attempts are counted one after the other.
    account = db.scalar(
        select(UserAccount).where(UserAccount.email == email).with_for_update()
    )
    if account is None:
        _matches(UNKNOWN_USER_HASH, password)
        raise HTTPException(401, "Wrong email or password")
    _check_password(db, account, password, 401, "Wrong email or password")
    return _login_response(account)


def get_account(db: Session, user_id: UUID) -> UserAccount:
    account = db.get(UserAccount, user_id)
    if account is None:
        raise HTTPException(401, "Please log in again")
    return account


def delete_account(db: Session, user: CurrentUser, password: str) -> None:
    account = db.get(UserAccount, user.id, with_for_update=True)
    if account is None:
        raise HTTPException(401, "Please log in again")
    _check_password(db, account, password, 403, "Wrong password")

    # The account is deleted last. If a service fails, the user can try again.
    for url in (
        f"{settings.instructor_url}/feedback",
        f"{settings.workout_url}/workout-data",
        f"{settings.profile_url}/profile",
    ):
        _delete_data(url, user.token)
    db.execute(delete(UserAccount).where(UserAccount.id == user.id))
    db.commit()


def _delete_data(url: str, token: str) -> None:
    try:
        response = httpx2.delete(
            url, headers={"Authorization": f"Bearer {token}"}, timeout=10
        )
        response.raise_for_status()
    except httpx2.HTTPError:
        raise HTTPException(
            503, "Not everything could be deleted. Please try again"
        ) from None


def _check_password(
    db: Session, account: UserAccount, password: str, status: int, message: str
) -> None:
    now = datetime.now(UTC)
    if account.locked_until is not None and account.locked_until > now:
        raise HTTPException(429, "Too many wrong passwords. Try again in 15 minutes")

    if _matches(account.password_hash, password):
        account.failed_logins = 0
        account.locked_until = None
        db.commit()
        return

    account.failed_logins += 1
    if account.failed_logins >= MAX_FAILED_LOGINS:
        account.failed_logins = 0
        account.locked_until = now + LOCK_TIME
    db.commit()
    raise HTTPException(status, message)


def _matches(password_hash: str, password: str) -> bool:
    try:
        return hasher.verify(password_hash, password)
    except VerifyMismatchError:
        return False


def _login_response(account: UserAccount) -> LoginOut:
    payload = {"sub": str(account.id), "exp": datetime.now(UTC) + TOKEN_LIFETIME}
    return LoginOut(
        access_token=jwt.encode(payload, settings.jwt_secret, "HS256"),
        user=UserOut.model_validate(account),
    )
