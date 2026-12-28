from fastapi import APIRouter

from app import service
from app.database import Db
from app.schemas import ProfileIn, ProfileOut
from app.security import User

router = APIRouter()


@router.get("/profile")
def get_profile(user: User, db: Db) -> ProfileOut:
    return service.get_profile(db, user.id)


@router.put("/profile")
def save_profile(data: ProfileIn, user: User, db: Db) -> ProfileOut:
    return service.save_profile(db, user.id, data)


@router.delete("/profile", status_code=204)
def delete_profile(user: User, db: Db) -> None:
    service.delete_profile(db, user.id)
