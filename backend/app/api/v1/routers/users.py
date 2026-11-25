from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.user import UserOut, UserProfileUpdate, ChangePasswordRequest
from app.schemas.auth import MessageResponse
from app.api.deps import get_current_user
from app.models.user import User
from app.services.auth_service import AuthService

router = APIRouter()

@router.get("/me", response_model=UserOut)
def get_my_profile(current_user: User = Depends(get_current_user)):
    """Retrieves profile of the authenticated user."""
    return UserOut.model_validate(current_user)

@router.patch("/me", response_model=UserOut)
def update_my_profile(
    update_data: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Updates user full name, dietary health profile, and app preferences."""
    updated_user = AuthService.update_profile(db, current_user, update_data)
    return UserOut.model_validate(updated_user)

@router.post("/me/change-password", response_model=MessageResponse)
def change_password(
    payload: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Verifies existing password and updates user credentials."""
    AuthService.change_password(db, current_user, payload)
    return MessageResponse(message="Password successfully changed.")
