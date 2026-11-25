import pytest
import bcrypt
from app.core.security import (
    get_password_hash,
    verify_password,
    verify_and_check_upgrade,
    create_access_token,
    decode_access_token,
    create_refresh_token,
    hash_token,
)
from app.core.config import Settings, DEFAULT_DEV_SECRET

def test_password_hashing_and_verification():
    raw_password = "StandardSecurePassword123!"
    hashed = get_password_hash(raw_password)
    
    assert hashed != raw_password
    assert hashed.startswith("$2b$") or hashed.startswith("$2a$")
    assert verify_password(raw_password, hashed) is True
    assert verify_password("IncorrectPassword123!", hashed) is False

def test_legacy_bcrypt_hash_compatibility_and_upgrade_flag():
    # Simulate a legacy account hashed using direct bcrypt (truncated to 72 bytes)
    plain = "LegacyUserPassword123!"
    legacy_bytes = plain.encode("utf-8")[:72]
    salt = bcrypt.gensalt(rounds=10)
    legacy_hash = bcrypt.hashpw(legacy_bytes, salt).decode("utf-8")

    # verify_and_check_upgrade must validate the password and indicate needs_upgrade=True
    is_valid, needs_upgrade = verify_and_check_upgrade(plain, legacy_hash)
    assert is_valid is True
    assert needs_upgrade is True

    # Standard verify_password convenience function must also return True for legacy passwords
    assert verify_password(plain, legacy_hash) is True

    # Wrong password against legacy hash must fail
    is_valid_wrong, _ = verify_and_check_upgrade("WrongPassword", legacy_hash)
    assert is_valid_wrong is False

def test_unicode_password_handling():
    unicode_password = "Пароль🔒NutriScore_营养_2026!✓"
    hashed = get_password_hash(unicode_password)
    
    assert verify_password(unicode_password, hashed) is True
    assert verify_password(unicode_password + "x", hashed) is False

def test_long_password_no_truncation_collision():
    base = "A" * 72
    pass1 = base + "DifferentEnd1"
    pass2 = base + "DifferentEnd2"

    hash1 = get_password_hash(pass1)
    
    assert verify_password(pass1, hash1) is True
    assert verify_password(pass2, hash1) is False
    assert verify_password(base, hash1) is False

def test_jwt_access_token_claims_and_signature():
    token = create_access_token(subject="user_123", role="consumer")
    payload = decode_access_token(token)
    
    assert payload is not None
    assert payload["sub"] == "user_123"
    assert payload["role"] == "consumer"
    assert payload["type"] == "access"
    assert payload["iss"] == "nutriscan-ai"

def test_refresh_token_entropy_and_hash():
    raw1, hash1, exp1 = create_refresh_token()
    raw2, hash2, exp2 = create_refresh_token()
    
    assert len(raw1) >= 48
    assert raw1 != raw2
    assert hash1 != hash2
    assert hash_token(raw1) == hash1

def test_production_configuration_validation_blocks_default_secret():
    prod_settings = Settings()
    prod_settings.ENVIRONMENT = "production"
    prod_settings.SECRET_KEY = DEFAULT_DEV_SECRET

    with pytest.raises(RuntimeError, match="FATAL SECURITY CONFIGURATION"):
        prod_settings.validate_production_configuration()

def test_production_configuration_validation_passes_with_strong_secret():
    prod_settings = Settings()
    prod_settings.ENVIRONMENT = "production"
    prod_settings.SECRET_KEY = "a_very_strong_production_secret_key_minimum_32_bytes_long"
    prod_settings.COOKIE_SECURE = True

    # Does not raise
    prod_settings.validate_production_configuration()
