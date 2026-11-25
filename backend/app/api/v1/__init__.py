from fastapi import APIRouter
from app.api.v1.routers import auth, users, products, ml

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(products.router, prefix="/products", tags=["Products"])
api_router.include_router(ml.router, prefix="/ml", tags=["Machine Learning"])
