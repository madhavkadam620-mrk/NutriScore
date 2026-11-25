from typing import Optional
from pydantic import BaseModel, EmailStr, Field
from app.schemas.user import UserOut

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, description="Minimum 8 characters with numbers and letters")
    full_name: str = Field(..., min_length=1, max_length=100)
    role: Optional[str] = "consumer"

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    token: str = Field(..., min_length=16)
    new_password: str = Field(..., min_length=8)

class VerifyEmailRequest(BaseModel):
    token: str = Field(..., min_length=16)

class MessageResponse(BaseModel):
    message: str
    detail: Optional[str] = None
