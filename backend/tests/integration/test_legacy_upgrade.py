import pytest
import bcrypt
from app.models.user import User
from app.core.security import get_password_hash, verify_password

def test_legacy_account_login_and_automatic_hash_upgrade(client, db):
    # Setup user with legacy direct bcrypt hash
    plain_password = "MyOldLegacyPassword123!"
    legacy_bytes = plain_password.encode("utf-8")[:72]
    salt = bcrypt.gensalt(rounds=10)
    legacy_hash = bcrypt.hashpw(legacy_bytes, salt).decode("utf-8")

    user = User(
        email="legacy_user@nutriscan.ai",
        hashed_password=legacy_hash,
        full_name="Legacy User",
        role="consumer",
        is_active=True,
        is_verified=True,
    )
    db.add(user)
    db.commit()

    # 1. Login with legacy password succeeds
    login_res = client.post("/api/v1/auth/login", json={"email": "legacy_user@nutriscan.ai", "password": plain_password})
    assert login_res.status_code == 200
    assert "access_token" in login_res.json()

    # 2. Verify that in the database, the hash was automatically upgraded to modern format
    db.refresh(user)
    new_hash = user.hashed_password
    assert new_hash != legacy_hash

    # 3. New hash verifies with the modern pre-hashed scheme
    assert verify_password(plain_password, new_hash) is True
