import uuid
import secrets
import hashlib
import bcrypt
from datetime import datetime, timedelta, timezone
from typing import Optional, Union, Any, Tuple
from jose import jwt, JWTError
from app.core.config import settings

def _prehash_password(plain_password: str) -> bytes:
    """
    Computes a cryptographic SHA-256 pre-hash of the plain text password.
    
    This standard pre-hashing technique:
    1. Eliminates bcrypt's 72-byte truncation boundary without losing entropy.
    2. Guarantees uniform 32-byte (64-char hex) input for bcrypt regardless of length.
    3. Handles arbitrary length and multi-byte UTF-8 Unicode passwords reliably.
    4. Prevents silent truncation vulnerabilities.
    """
    return hashlib.sha256(plain_password.encode("utf-8")).hexdigest().encode("utf-8")

def verify_and_check_upgrade(plain_password: str, hashed_password: str) -> Tuple[bool, bool]:
    """
    Verifies a password against a hash and indicates whether the hash should be upgraded.
    
    Returns:
        (is_valid: bool, needs_upgrade: bool)
        
    Migration Logic:
    1. First tries modern SHA-256 pre-hashed bcrypt verification.
    2. If that fails, checks if the password verifies directly against legacy bcrypt (truncated to 72 bytes).
    3. If legacy verification succeeds, flags needs_upgrade=True so the caller can update the hash seamlessly.
    """
    hashed_bytes = hashed_password.encode("utf-8")

    # 1. Check modern pre-hashed scheme
    try:
        prehashed = _prehash_password(plain_password)
        if bcrypt.checkpw(prehashed, hashed_bytes):
            return True, False
    except Exception:
        pass

    # 2. Check legacy direct bcrypt scheme (with 72-byte safe truncation)
    try:
        legacy_bytes = plain_password.encode("utf-8")[:72]
        if bcrypt.checkpw(legacy_bytes, hashed_bytes):
            return True, True  # Valid, but needs upgrade to modern pre-hashed format
    except Exception:
        pass

    return False, False

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Convenience helper returning bool validity."""
    is_valid, _ = verify_and_check_upgrade(plain_password, hashed_password)
    return is_valid

def get_password_hash(password: str) -> str:
    """Hashes a password using the modern SHA-256 pre-hashed bcrypt scheme."""
    prehashed = _prehash_password(password)
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(prehashed, salt).decode("utf-8")

def create_access_token(subject: Union[str, Any], role: str, expires_delta: Optional[timedelta] = None) -> str:
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode = {
        "sub": str(subject),
        "role": role,
        "exp": expire,
        "iat": datetime.now(timezone.utc),
        "iss": "nutriscan-ai",
        "type": "access",
    }
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def create_refresh_token() -> tuple[str, str, datetime]:
    """Generates an opaque refresh token, its SHA-256 hash, and expiration timestamp."""
    raw_token = secrets.token_urlsafe(48)
    token_hash = hash_token(raw_token)
    expires_at = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    return raw_token, token_hash, expires_at

def generate_verification_token() -> tuple[str, str, datetime]:
    """Generates an email verification token, its SHA-256 hash, and 24-hour expiration timestamp."""
    raw_token = secrets.token_urlsafe(32)
    token_hash = hash_token(raw_token)
    expires_at = datetime.now(timezone.utc) + timedelta(hours=24)
    return raw_token, token_hash, expires_at

def generate_password_reset_token() -> tuple[str, str, datetime]:
    """Generates a password reset token, its SHA-256 hash, and 1-hour expiration timestamp."""
    raw_token = secrets.token_urlsafe(32)
    token_hash = hash_token(raw_token)
    expires_at = datetime.now(timezone.utc) + timedelta(hours=1)
    return raw_token, token_hash, expires_at

def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()

def decode_access_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        if payload.get("type") != "access":
            return None
        return payload
    except JWTError:
        return None
