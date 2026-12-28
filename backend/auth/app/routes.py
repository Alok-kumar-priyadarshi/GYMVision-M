from fastapi import APIRouter

from app import service
from app.database import Db
from app.schemas import DeleteAccountIn, LoginIn, LoginOut, RegisterIn, UserOut
from app.security import User

router = APIRouter(prefix="/auth")


@router.post("/register", status_code=201)
def register(data: RegisterIn, db: Db) -> LoginOut:
    return service.register(db, data.email, data.password)


@router.post("/login")
def login(data: LoginIn, db: Db) -> LoginOut:
    return service.login(db, data.email, data.password)


@router.get("/me")
def me(user: User, db: Db) -> UserOut:
    return UserOut.model_validate(service.get_account(db, user.id))


@router.post("/delete-account", status_code=204)
def delete_account(data: DeleteAccountIn, user: User, db: Db) -> None:
    service.delete_account(db, user, data.password)
