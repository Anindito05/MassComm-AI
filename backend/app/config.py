# app/config.py
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    DB_HOST: str = "localhost"
    DB_PORT: str = "3306"
    DB_USER: str = "root"
    DB_PASSWORD: str = ""
    DB_NAME: str = "infy_spring_2026"
    FIREBASE_CREDS_PATH: str = "firebase_credentials.json"
    ollama_api_url: str = "https://api.your-ollama-cloud-provider.com/v1/chat/completions"
    ollama_api_key: str = ""
    ollama_model: str = "gemma4:cloud"
    twilio_account_sid: str = ""
    twilio_auth_token: str = ""
    twilio_phone_number: str = ""
    @property
    def DATABASE_URL(self) -> str:
        return f"mysql+pymysql://{self.DB_USER}:{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore") 

settings = Settings()