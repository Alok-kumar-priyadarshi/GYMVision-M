from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # The .env file also has settings for the tests, which are ignored here.
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    frontend_url: str = "http://localhost:5173"
    jwt_secret: str = Field(min_length=32)


settings = Settings()
