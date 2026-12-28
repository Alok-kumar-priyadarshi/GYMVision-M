import os

from dotenv import dotenv_values
from sqlalchemy import make_url

# Tests empty the tables, so they use another database with "_test" in its name.
url = make_url(os.environ.get("DATABASE_URL") or dotenv_values(".env")["DATABASE_URL"])
test_url = url.set(database=f"{url.database}_test")
os.environ["DATABASE_URL"] = test_url.render_as_string(hide_password=False)
os.environ["JWT_SECRET"] = "only-for-tests-only-for-tests-only-for-tests"

from datetime import UTC, datetime, timedelta
from uuid import uuid4

import jwt
import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import text

from app.database import engine
from app.main import app

TABLES = "instructor.feedback"


@pytest.fixture(scope="session", autouse=True)
def tables():
    command.upgrade(Config("alembic.ini"), "head")


@pytest.fixture(autouse=True)
def empty_tables(tables):
    with engine.begin() as connection:
        connection.execute(text(f"TRUNCATE {TABLES} CASCADE"))


@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture
def new_user():
    """Returns login headers for a new user."""

    def create() -> dict[str, str]:
        expires = datetime.now(UTC) + timedelta(hours=1)
        payload = {"sub": str(uuid4()), "exp": expires}
        token = jwt.encode(payload, os.environ["JWT_SECRET"], "HS256")
        return {"Authorization": f"Bearer {token}"}

    return create


@pytest.fixture
def user(new_user):
    return new_user()
