from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from app.core.config import settings
from app.core.database import engine, Base
from app.api.v1 import api_router
from app.models.user import User
from app.core.security import get_password_hash
from app.core.database import SessionLocal

logger = logging.getLogger("uvicorn.error")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Enforce production security configuration validation
    settings.validate_production_configuration()

    # In development mode, auto-create tables if running without migrations
    if settings.ENVIRONMENT != "production":
        Base.metadata.create_all(bind=engine)
    
    # Secure initial administrator provisioning
    # In production, ONLY runs if INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD are provided via environment variables.
    # In development, provides a fallback development admin if no admin account exists yet.
    db = SessionLocal()
    try:
        existing_admin = db.query(User).filter(User.role == "admin").first()
        if not existing_admin:
            if settings.INITIAL_ADMIN_EMAIL and settings.INITIAL_ADMIN_PASSWORD:
                admin_user = User(
                    email=settings.INITIAL_ADMIN_EMAIL.lower(),
                    hashed_password=get_password_hash(settings.INITIAL_ADMIN_PASSWORD),
                    full_name=settings.INITIAL_ADMIN_NAME,
                    role="admin",
                    is_active=True,
                    is_verified=True,
                    health_profile={"dietary_flags": [], "allergens": [], "chronic_conditions": []},
                    preferences={"theme": "light", "measurement_system": "metric", "email_notifications": True},
                )
                db.add(admin_user)
                db.commit()
                logger.info(f"Provisioned initial administrator: {settings.INITIAL_ADMIN_EMAIL}")
            elif settings.ENVIRONMENT != "production":
                # Local development seed only
                dev_admin = User(
                    email="admin@nutriscan.ai",
                    hashed_password=get_password_hash("AdminPass123!"),
                    full_name="Dr. Jane Doe",
                    role="admin",
                    is_active=True,
                    is_verified=True,
                    health_profile={"dietary_flags": ["vegetarian"], "allergens": ["peanuts"], "chronic_conditions": ["hypertension"]},
                    preferences={"theme": "light", "measurement_system": "metric", "email_notifications": True},
                )
                db.add(dev_admin)
                db.commit()
                logger.info("Provisioned development admin (admin@nutriscan.ai)")
    finally:
        db.close()

    yield

def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.PROJECT_NAME,
        version="1.0.0",
        openapi_url=f"{settings.API_V1_STR}/openapi.json",
        docs_url=f"{settings.API_V1_STR}/docs",
        redoc_url=f"{settings.API_V1_STR}/redoc",
        lifespan=lifespan,
    )

    # CORS configuration - explicitly restricted to trusted origins with credentials
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.BACKEND_CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "Accept", "Origin", "X-Requested-With"],
    )

    # Include API Routers
    app.include_router(api_router, prefix=settings.API_V1_STR)

    @app.get("/health")
    def health_check():
        return {"status": "ok", "project": settings.PROJECT_NAME, "environment": settings.ENVIRONMENT}

    return app

app = create_app()
