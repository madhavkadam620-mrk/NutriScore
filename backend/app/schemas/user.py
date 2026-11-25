from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, EmailStr, Field

class HealthProfileSchema(BaseModel):
    dietary_flags: List[str] = Field(default_factory=list)
    allergens: List[str] = Field(default_factory=list)
    chronic_conditions: List[str] = Field(default_factory=list)

class UserPreferencesSchema(BaseModel):
    theme: str = "light"
    measurement_system: str = "metric"
    email_notifications: bool = True

class UserOut(BaseModel):
    id: str
    email: EmailStr
    full_name: str
    role: str
    is_active: bool
    is_verified: bool
    health_profile: Dict[str, Any]
    preferences: Dict[str, Any]
    created_at: datetime
    updated_at: datetime
    last_login: Optional[datetime] = None

    class Config:
        from_attributes = True

class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=1, max_length=100)
    health_profile: Optional[HealthProfileSchema] = None
    preferences: Optional[UserPreferencesSchema] = None

class ChangePasswordRequest(BaseModel):
    current_password: str = Field(..., min_length=8)
    new_password: str = Field(..., min_length=8)

class UserRoleUpdate(BaseModel):
    role: str = Field(..., pattern="^(consumer|researcher|admin)$")
