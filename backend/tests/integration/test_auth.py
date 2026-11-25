import pytest
from app.models.user import User
from app.core.security import get_password_hash

def test_register_user_success(client):
    payload = {
        "email": "fresh_researcher@university.edu",
        "password": "SecurePassword123!",
        "full_name": "Dr. Marie Curie",
        "role": "researcher",
    }
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert "Registration successful" in data["message"]
    assert "Verification token generated" in data["detail"]

def test_register_duplicate_email_conflict(client):
    payload = {
        "email": "duplicate@nutriscan.ai",
        "password": "SecurePassword123!",
        "full_name": "Duplicate User",
    }
    res1 = client.post("/api/v1/auth/register", json=payload)
    assert res1.status_code == 201

    res2 = client.post("/api/v1/auth/register", json=payload)
    assert res2.status_code == 409
    assert "already exists" in res2.json()["detail"]

def test_login_success_and_cookie_generation(client, db):
    user = User(
        email="logintest@nutriscan.ai",
        hashed_password=get_password_hash("ValidPass123!"),
        full_name="Valid User",
        role="consumer",
        is_active=True,
        is_verified=True,
    )
    db.add(user)
    db.commit()

    login_payload = {
        "email": "logintest@nutriscan.ai",
        "password": "ValidPass123!",
    }
    response = client.post("/api/v1/auth/login", json=login_payload)
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "logintest@nutriscan.ai"
    assert "refresh_token" in response.cookies

def test_login_invalid_password_rejected(client, db):
    user = User(
        email="wrongpass@nutriscan.ai",
        hashed_password=get_password_hash("CorrectPass123!"),
        full_name="Wrong Pass User",
        role="consumer",
        is_active=True,
        is_verified=True,
    )
    db.add(user)
    db.commit()

    response = client.post("/api/v1/auth/login", json={"email": "wrongpass@nutriscan.ai", "password": "WrongPassword"})
    assert response.status_code == 401
    assert "Invalid email or password" in response.json()["detail"]

def test_get_auth_me_endpoint(client, db):
    user = User(
        email="me_endpoint@nutriscan.ai",
        hashed_password=get_password_hash("Password123!"),
        full_name="Me Tester",
        role="consumer",
        is_active=True,
        is_verified=True,
    )
    db.add(user)
    db.commit()

    login_res = client.post("/api/v1/auth/login", json={"email": "me_endpoint@nutriscan.ai", "password": "Password123!"})
    token = login_res.json()["access_token"]

    # Test GET /api/v1/auth/me
    headers = {"Authorization": f"Bearer {token}"}
    me_res = client.get("/api/v1/auth/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "me_endpoint@nutriscan.ai"

def test_refresh_token_rotation_and_revocation(client, db):
    user = User(
        email="rotate@nutriscan.ai",
        hashed_password=get_password_hash("Password123!"),
        full_name="Rotate Tester",
        role="consumer",
        is_active=True,
        is_verified=True,
    )
    db.add(user)
    db.commit()

    login_res = client.post("/api/v1/auth/login", json={"email": "rotate@nutriscan.ai", "password": "Password123!"})
    cookie_token = login_res.cookies.get("refresh_token")
    assert cookie_token is not None

    # Call refresh endpoint with cookie
    refresh_res = client.post("/api/v1/auth/refresh")
    assert refresh_res.status_code == 200
    new_cookie = refresh_res.cookies.get("refresh_token")
    assert new_cookie is not None
    assert new_cookie != cookie_token

    # Logout
    logout_res = client.post("/api/v1/auth/logout")
    assert logout_res.status_code == 200

    # Refresh after logout must fail
    second_refresh = client.post("/api/v1/auth/refresh")
    assert second_refresh.status_code == 401

def test_email_verification_workflow(client, db):
    # Register to generate token
    reg_res = client.post("/api/v1/auth/register", json={
        "email": "verify_me@nutriscan.ai",
        "password": "Password123!",
        "full_name": "Verify Tester",
    })
    detail = reg_res.json()["detail"]
    token = detail.split(": ")[1].strip()

    # Verify email
    verify_res = client.post("/api/v1/auth/verify-email", json={"token": token})
    assert verify_res.status_code == 200
    assert "verified successfully" in verify_res.json()["message"]

    # Reusing the token must fail
    reuse_res = client.post("/api/v1/auth/verify-email", json={"token": token})
    assert reuse_res.status_code == 400

def test_forgot_and_reset_password_workflow(client, db):
    user = User(
        email="reset_me@nutriscan.ai",
        hashed_password=get_password_hash("OldPassword123!"),
        full_name="Reset Tester",
        role="consumer",
        is_active=True,
        is_verified=True,
    )
    db.add(user)
    db.commit()

    # Request reset
    forgot_res = client.post("/api/v1/auth/forgot-password", json={"email": "reset_me@nutriscan.ai"})
    assert forgot_res.status_code == 200
    token = forgot_res.json()["detail"].split(": ")[1].strip()

    # Perform reset
    reset_res = client.post("/api/v1/auth/reset-password", json={
        "token": token,
        "new_password": "NewSuperPassword123!",
    })
    assert reset_res.status_code == 200

    # Old password fails
    old_login = client.post("/api/v1/auth/login", json={"email": "reset_me@nutriscan.ai", "password": "OldPassword123!"})
    assert old_login.status_code == 401

    # New password succeeds
    new_login = client.post("/api/v1/auth/login", json={"email": "reset_me@nutriscan.ai", "password": "NewSuperPassword123!"})
    assert new_login.status_code == 200
