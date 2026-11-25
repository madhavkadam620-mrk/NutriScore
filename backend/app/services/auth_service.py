from datetime import datetime, timezone
from typing import Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.user import User, RefreshToken, EmailVerification, PasswordReset
from app.core import security
from app.schemas.auth import RegisterRequest, LoginRequest
from app.schemas.user import UserProfileUpdate, ChangePasswordRequest

class AuthService:
    @staticmethod
    def register_user(db: Session, request: RegisterRequest) -> tuple[User, str]:
        existing_user = db.query(User).filter(User.email == request.email.lower()).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email address already exists."
            )

        hashed_password = security.get_password_hash(request.password)
        
        # New users start unverified unless in local development where auto-verification flag is enabled
        new_user = User(
            email=request.email.lower(),
            hashed_password=hashed_password,
            full_name=request.full_name,
            role=request.role if request.role in ["consumer", "researcher"] else "consumer",
            is_active=True,
            is_verified=False,
            health_profile={"dietary_flags": [], "allergens": [], "chronic_conditions": []},
            preferences={"theme": "light", "measurement_system": "metric", "email_notifications": True},
        )
        db.add(new_user)
        db.flush()

        # Generate email verification token
        raw_token, token_hash, expires_at = security.generate_verification_token()
        verification_record = EmailVerification(
            user_id=new_user.id,
            token_hash=token_hash,
            expires_at=expires_at,
        )
        db.add(verification_record)
        db.commit()
        db.refresh(new_user)

        return new_user, raw_token

    @staticmethod
    def authenticate_user(db: Session, request: LoginRequest) -> tuple[User, str, str]:
        user = db.query(User).filter(User.email == request.email.lower()).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password."
            )

        is_valid, needs_upgrade = security.verify_and_check_upgrade(request.password, user.hashed_password)
        if not is_valid:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password."
            )

        # Seamless Hash Upgrade: If the account used legacy direct bcrypt, upgrade to modern pre-hashed bcrypt
        if needs_upgrade:
            user.hashed_password = security.get_password_hash(request.password)

        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="This account has been deactivated."
            )

        # Update last login timestamp
        user.last_login = datetime.now(timezone.utc)

        # Create JWT Access Token
        access_token = security.create_access_token(subject=user.id, role=user.role)

        # Create Refresh Token & store in DB
        raw_refresh_token, token_hash, expires_at = security.create_refresh_token()
        refresh_record = RefreshToken(
            user_id=user.id,
            token_hash=token_hash,
            expires_at=expires_at,
        )
        db.add(refresh_record)
        db.commit()
        db.refresh(user)

        return user, access_token, raw_refresh_token

    @staticmethod
    def refresh_session(db: Session, raw_refresh_token: str) -> tuple[User, str, str]:
        if not raw_refresh_token:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Refresh token missing from cookie."
            )

        token_hash = security.hash_token(raw_refresh_token)
        refresh_record = db.query(RefreshToken).filter(RefreshToken.token_hash == token_hash).first()

        if not refresh_record or not refresh_record.is_valid:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Refresh token is invalid or expired."
            )

        user = refresh_record.user
        if not user or not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User account is inactive."
            )

        # Revoke old refresh token (Token rotation strategy)
        refresh_record.revoked_at = datetime.now(timezone.utc)

        # Issue new Access Token and new Refresh Token
        new_access_token = security.create_access_token(subject=user.id, role=user.role)
        new_raw_refresh, new_token_hash, new_expires = security.create_refresh_token()

        new_record = RefreshToken(
            user_id=user.id,
            token_hash=new_token_hash,
            expires_at=new_expires,
        )
        db.add(new_record)
        db.commit()
        db.refresh(user)

        return user, new_access_token, new_raw_refresh

    @staticmethod
    def revoke_refresh_token(db: Session, raw_refresh_token: Optional[str]) -> None:
        if not raw_refresh_token:
            return
        token_hash = security.hash_token(raw_refresh_token)
        record = db.query(RefreshToken).filter(RefreshToken.token_hash == token_hash).first()
        if record:
            record.revoked_at = datetime.now(timezone.utc)
            db.commit()

    @staticmethod
    def verify_email_token(db: Session, raw_token: str) -> User:
        token_hash = security.hash_token(raw_token)
        record = db.query(EmailVerification).filter(EmailVerification.token_hash == token_hash).first()

        record_expires = record.expires_at if record.expires_at.tzinfo else record.expires_at.replace(tzinfo=timezone.utc)
        if not record or record.used_at is not None or record_expires < datetime.now(timezone.utc):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid or expired email verification token."
            )

        user = record.user
        user.is_verified = True
        record.used_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def request_password_reset(db: Session, email: str) -> Optional[str]:
        user = db.query(User).filter(User.email == email.lower()).first()
        if not user:
            # Return None silently to prevent user enumeration attacks
            return None

        raw_token, token_hash, expires_at = security.generate_password_reset_token()
        reset_record = PasswordReset(
            user_id=user.id,
            token_hash=token_hash,
            expires_at=expires_at,
        )
        db.add(reset_record)
        db.commit()
        return raw_token

    @staticmethod
    def reset_password(db: Session, raw_token: str, new_password: str) -> None:
        token_hash = security.hash_token(raw_token)
        record = db.query(PasswordReset).filter(PasswordReset.token_hash == token_hash).first()

        record_expires = record.expires_at if record.expires_at.tzinfo else record.expires_at.replace(tzinfo=timezone.utc)
        if not record or record.used_at is not None or record_expires < datetime.now(timezone.utc):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid or expired password reset token."
            )

        user = record.user
        user.hashed_password = security.get_password_hash(new_password)
        record.used_at = datetime.now(timezone.utc)

        # Invalidate all active refresh sessions for this user on password reset
        active_tokens = db.query(RefreshToken).filter(
            RefreshToken.user_id == user.id,
            RefreshToken.revoked_at.is_(None)
        ).all()
        for t in active_tokens:
            t.revoked_at = datetime.now(timezone.utc)

        db.commit()

    @staticmethod
    def change_password(db: Session, user: User, request: ChangePasswordRequest) -> None:
        if not security.verify_password(request.current_password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is incorrect."
            )

        user.hashed_password = security.get_password_hash(request.new_password)
        db.commit()

    @staticmethod
    def update_profile(db: Session, user: User, update_data: UserProfileUpdate) -> User:
        if update_data.full_name is not None:
            user.full_name = update_data.full_name
        if update_data.health_profile is not None:
            user.health_profile = update_data.health_profile.model_dump()
        if update_data.preferences is not None:
            user.preferences = update_data.preferences.model_dump()

        db.commit()
        db.refresh(user)
        return user
