from collections.abc import Iterator
from typing import Annotated, ClassVar

from fastapi import Depends
from sqlalchemy import MetaData, Text, create_engine
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import DeclarativeBase, Session

from app.config import settings

SCHEMA = "instructor"

engine = create_engine(settings.database_url, pool_pre_ping=True)


class Base(DeclarativeBase):
    metadata = MetaData(schema=SCHEMA)
    type_annotation_map: ClassVar = {str: Text}


def get_db() -> Iterator[Session]:
    # Saved rows are not read again after a commit. That saves a trip to the database.
    with Session(engine, expire_on_commit=False) as session:
        yield session


Db = Annotated[Session, Depends(get_db)]


def open_connections() -> None:
    """Connects before the first request, so no user has to wait for it."""
    try:
        connections = [engine.connect() for _ in range(3)]
    except OperationalError:
        return  # The next request connects, or tells the user about the problem.
    for connection in connections:
        connection.close()  # Goes back to the pool and stays open.
