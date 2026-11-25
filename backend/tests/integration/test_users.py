from app.models.user import User
from app.core.security import get_password_hash

def test_admin_authorization_enforced(client, db):
    # Create regular consumer user
    consumer = User(
        email="consumer_user@nutriscan.ai",
        hashed_password=get_password_hash("Password123!"),
        full_name="Consumer User",
        role="consumer",
        is_active=True,
        is_verified=True,
    )
    # Create admin user
    admin = User(
        email="admin_user@nutriscan.ai",
        hashed_password=get_password_hash("Password123!"),
        full_name="Admin User",
        role="admin",
        is_active=True,
        is_verified=True,
    )
    db.add(consumer)
    db.add(admin)
    db.commit()

    # Consumer login
    login_consumer = client.post("/api/v1/auth/login", json={"email": "consumer_user@nutriscan.ai", "password": "Password123!"})
    consumer_token = login_consumer.json()["access_token"]

    # Admin login
    login_admin = client.post("/api/v1/auth/login", json={"email": "admin_user@nutriscan.ai", "password": "Password123!"})
    admin_token = login_admin.json()["access_token"]

    # Unauthenticated request to /api/v1/users/me must be rejected with 401
    unauth_res = client.get("/api/v1/users/me")
    assert unauth_res.status_code == 401

    # Consumer accessing /api/v1/users/me succeeds with 200
    consumer_res = client.get("/api/v1/users/me", headers={"Authorization": f"Bearer {consumer_token}"})
    assert consumer_res.status_code == 200
    assert consumer_res.json()["role"] == "consumer"

    # Admin accessing /api/v1/users/me succeeds with 200
    admin_res = client.get("/api/v1/users/me", headers={"Authorization": f"Bearer {admin_token}"})
    assert admin_res.status_code == 200
    assert admin_res.json()["role"] == "admin"

def test_update_user_profile(client, db):
    user = User(
        email="update_tester@nutriscan.ai",
        hashed_password=get_password_hash("Password123!"),
        full_name="Original Name",
        role="consumer",
        is_active=True,
        is_verified=True,
    )
    db.add(user)
    db.commit()

    login_res = client.post("/api/v1/auth/login", json={"email": "update_tester@nutriscan.ai", "password": "Password123!"})
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Patch profile
    patch_res = client.patch(
        "/api/v1/users/me",
        headers=headers,
        json={
            "full_name": "Updated Name",
            "health_profile": {
                "dietary_flags": ["vegetarian"],
                "allergens": ["dairy"],
                "chronic_conditions": [],
            },
        },
    )
    assert patch_res.status_code == 200
    data = patch_res.json()
    assert data["full_name"] == "Updated Name"
    assert data["health_profile"]["dietary_flags"] == ["vegetarian"]
    assert data["health_profile"]["allergens"] == ["dairy"]

def test_change_password_endpoint(client, db):
    user = User(
        email="change_pw@nutriscan.ai",
        hashed_password=get_password_hash("OldPassword123!"),
        full_name="Password Changer",
        role="consumer",
        is_active=True,
        is_verified=True,
    )
    db.add(user)
    db.commit()

    login_res = client.post("/api/v1/auth/login", json={"email": "change_pw@nutriscan.ai", "password": "OldPassword123!"})
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Change password with wrong current password
    fail_res = client.post(
        "/api/v1/users/me/change-password",
        headers=headers,
        json={"current_password": "WrongPassword", "new_password": "BrandNewPassword123!"},
    )
    assert fail_res.status_code == 400

    # Change password successfully
    success_res = client.post(
        "/api/v1/users/me/change-password",
        headers=headers,
        json={"current_password": "OldPassword123!", "new_password": "BrandNewPassword123!"},
    )
    assert success_res.status_code == 200

    # Old password fails
    login_old = client.post("/api/v1/auth/login", json={"email": "change_pw@nutriscan.ai", "password": "OldPassword123!"})
    assert login_old.status_code == 401

    # New password succeeds
    login_new = client.post("/api/v1/auth/login", json={"email": "change_pw@nutriscan.ai", "password": "BrandNewPassword123!"})
    assert login_new.status_code == 200
