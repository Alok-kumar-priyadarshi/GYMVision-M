from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from threading import Thread

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import OperationalError

from app.config import settings
from app.database import open_connections
from app.routes import router


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    Thread(target=open_connections, daemon=True).start()
    yield


app = FastAPI(title="GYMVision Instructor", lifespan=lifespan)

# Only our frontend may call this service from a browser.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(router)


@app.exception_handler(OperationalError)
def database_unavailable(request: Request, error: OperationalError) -> JSONResponse:
    return JSONResponse({"detail": "The database does not answer"}, 503)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
