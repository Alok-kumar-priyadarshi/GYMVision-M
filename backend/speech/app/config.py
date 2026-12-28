from typing import Annotated

from pydantic import AfterValidator, Field
from pydantic_settings import BaseSettings, SettingsConfigDict

# A "/" at the end is removed, so "https://my-app.com/" works too.
Address = Annotated[str, AfterValidator(lambda text: text.rstrip("/"))]


class Settings(BaseSettings):
    # The .env file also has settings for the tests, which are ignored here.
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    frontend_url: Address = "http://localhost:5173"
    jwt_secret: str = Field(min_length=32)


settings = Settings()
