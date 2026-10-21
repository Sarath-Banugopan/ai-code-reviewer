from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_NAME: str = "AI Code Reviewer"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    GEMINI_API_KEY: str
    GITHUB_TOKEN: str | None = None

    class Config:
        env_file = ".env"


settings = Settings()