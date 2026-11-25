from fastapi import APIRouter, Depends, HTTPException, status, Response, Request
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.config import settings
from app.schemas.auth import (
    RegisterRequest,
    LoginRequest,
    TokenResponse,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    VerifyEmailRequest,
    MessageResponse,
)
from app.schemas.user import UserOut
from app.services.auth_service import AuthService
from app.api.deps import get_current_user
from app.models.user import User

router = APIRouter()

@router.post("/register", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
def register(request: RegisterRequest, db: Session = Depends(get_db)):
    """Registers a new user and generates an email verification token."""
    if settings.ENVIRONMENT != "development":
        raise HTTPException(status_code=503, detail="Registration requires a configured email delivery service.")
    user, raw_verification_token = AuthService.register_user(db, request)
    return MessageResponse(
        message="Registration successful. Please verify your email.",
        detail=f"Verification token generated for {user.email}: {raw_verification_token}" if settings.ENVIRONMENT == "development" else None
    )

@router.post("/login", response_model=TokenResponse)
def login(request: LoginRequest, response: Response, db: Session = Depends(get_db)):
    """Authenticates user credentials and issues Access Token & HttpOnly SameSite Refresh Cookie."""
    user, access_token, raw_refresh_token = AuthService.authenticate_user(db, request)

    # Set secure HttpOnly cookie
    response.set_cookie(
        key=settings.REFRESH_COOKIE_NAME,
        value=raw_refresh_token,
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 86400,
        path=settings.REFRESH_COOKIE_PATH,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
    )

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserOut.model_validate(user),
    )

@router.post("/refresh", response_model=TokenResponse)
def refresh_token(request: Request, response: Response, db: Session = Depends(get_db)):
    """Rotates refresh token and issues a new access token using the HttpOnly cookie."""
    cookie_token = request.cookies.get(settings.REFRESH_COOKIE_NAME)
    user, new_access, new_refresh = AuthService.refresh_session(db, cookie_token)

    response.set_cookie(
        key=settings.REFRESH_COOKIE_NAME,
        value=new_refresh,
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 86400,
        path=settings.REFRESH_COOKIE_PATH,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
    )

    return TokenResponse(
        access_token=new_access,
        token_type="bearer",
        user=UserOut.model_validate(user),
    )

@router.post("/logout", response_model=MessageResponse)
def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    """Revokes active refresh token session and clears the browser HttpOnly cookie."""
    cookie_token = request.cookies.get(settings.REFRESH_COOKIE_NAME)
    AuthService.revoke_refresh_token(db, cookie_token)

    response.delete_cookie(
        key=settings.REFRESH_COOKIE_NAME,
        path=settings.REFRESH_COOKIE_PATH,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
    )

    return MessageResponse(message="Session successfully terminated.")

@router.get("/me", response_model=UserOut)
def get_current_user_auth(current_user: User = Depends(get_current_user)):
    """Retrieves profile of the currently authenticated user via GET /auth/me."""
    return UserOut.model_validate(current_user)

@router.post("/verify-email", response_model=MessageResponse)
def verify_email(payload: VerifyEmailRequest, db: Session = Depends(get_db)):
    """Validates verification token and activates the account."""
    user = AuthService.verify_email_token(db, payload.token)
    return MessageResponse(message=f"Email address {user.email} verified successfully.")

@router.post("/forgot-password", response_model=MessageResponse)
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """Initiates password recovery. Always returns success to prevent user enumeration."""
    if settings.ENVIRONMENT != "development":
        raise HTTPException(status_code=503, detail="Password recovery requires a configured email delivery service.")
    raw_token = AuthService.request_password_reset(db, payload.email)
    detail_msg = f"Reset token generated: {raw_token}" if raw_token else "If the email exists, a token was prepared."
    return MessageResponse(
        message="If this email is registered, password recovery instructions have been sent.",
        detail=detail_msg,
    )

@router.post("/reset-password", response_model=MessageResponse)
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    """Validates reset token and sets new password."""
    AuthService.reset_password(db, payload.token, payload.new_password)
    return MessageResponse(message="Password reset successfully. Please sign in with your new credentials.")
