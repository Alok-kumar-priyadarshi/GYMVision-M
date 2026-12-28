from typing import Annotated

from pydantic import AfterValidator, Field
from pydantic_settings import BaseSettings, SettingsConfigDict

# A "/" at the end is removed, so "https://my-app.com/" works too.
Address = Annotated[str, AfterValidator(lambda text: text.rstrip("/"))]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    frontend_url: Address = "http://localhost:5173"
    jwt_secret: str = Field(min_length=32)
    database_url: str
    workout_url: Address = "http://127.0.0.1:8003"
    # Without a key, the ready-made feedback is used.
    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-120b"


settings = Settings()
