from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    anthropic_api_key: str
    model: str = "claude-sonnet-4-6"
    max_input_tokens: int = 8000
    max_output_tokens: int = 4000
    pdf_max_bytes: int = 5 * 1024 * 1024  # 5 MB

    class Config:
        env_file = ".env"


settings = Settings()
