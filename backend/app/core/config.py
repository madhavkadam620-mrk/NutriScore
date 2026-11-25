import os
from pathlib import Path
from dotenv import load_dotenv
load_dotenv(Path(__file__).resolve().parents[2] / ".env")
from typing import List

DEFAULT_DEV_SECRET = "nutriscan_ai_super_secret_jwt_key_development_only_change_in_prod_32bytes!"

class Settings:
    PROJECT_NAME: str = "NutriScan AI"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development").lower()
    
    # Security & JWT
    SECRET_KEY: str = os.getenv("SECRET_KEY", DEFAULT_DEV_SECRET)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # Cookie Configuration
    REFRESH_COOKIE_NAME: str = "refresh_token"
    REFRESH_COOKIE_PATH: str = "/api/v1/auth"
    # Strict Secure cookie in production
    COOKIE_SECURE: bool = (os.getenv("ENVIRONMENT", "development").lower() == "production")
    COOKIE_SAMESITE: str = "lax"
    
    # Initial Admin Seed Configuration (Only active in development, or via explicit env vars)
    INITIAL_ADMIN_EMAIL: str = os.getenv("INITIAL_ADMIN_EMAIL", "")
    INITIAL_ADMIN_PASSWORD: str = os.getenv("INITIAL_ADMIN_PASSWORD", "")
    INITIAL_ADMIN_NAME: str = os.getenv("INITIAL_ADMIN_NAME", "Administrator")
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{Path(__file__).resolve().parents[2] / 'nutriscan_dev.db'}")
    
    # CORS (Restricted trusted origins)
    BACKEND_CORS_ORIGINS: List[str] = [
        origin.strip()
        for origin in os.getenv(
            "BACKEND_CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",")
        if origin.strip()
    ]

    def validate_production_configuration(self) -> None:
        """
        Guarantees that production cannot start with insecure development secrets.
        Raises RuntimeError if misconfigured in production.
        """
        if self.ENVIRONMENT == "production":
            if not self.SECRET_KEY or self.SECRET_KEY == DEFAULT_DEV_SECRET or len(self.SECRET_KEY) < 32:
                raise RuntimeError(
                    "FATAL SECURITY CONFIGURATION: In production, SECRET_KEY must be set to a strong unique secret (minimum 32 bytes) via environment variables."
                )
            if not self.COOKIE_SECURE:
                raise RuntimeError(
                    "FATAL SECURITY CONFIGURATION: In production, COOKIE_SECURE must be True."
                )

settings = Settings()
