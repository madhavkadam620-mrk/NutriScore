"""create_user_and_auth_session_tables

Revision ID: d96bb78ac40e
Revises: 
Create Date: 2026-11-21 17:03:32.218963

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'd96bb78ac40e'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    from app.models.user import User, RefreshToken, EmailVerification, PasswordReset
    for model in (User, RefreshToken, EmailVerification, PasswordReset):
        model.__table__.create(op.get_bind(), checkfirst=True)


def downgrade() -> None:
    from app.models.user import User, RefreshToken, EmailVerification, PasswordReset
    for model in (PasswordReset, EmailVerification, RefreshToken, User):
        model.__table__.drop(op.get_bind(), checkfirst=True)
