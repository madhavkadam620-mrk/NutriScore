import uuid
from datetime import datetime, timezone
from sqlalchemy import (
    Column,
    String,
    Boolean,
    DateTime,
    ForeignKey,
    Text,
    Numeric,
    JSON,
    Integer,
)
from sqlalchemy.orm import relationship
from app.core.database import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

class Product(Base):
    __tablename__ = "products"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    barcode = Column(String(50), unique=True, index=True, nullable=True)
    name = Column(String(500), nullable=False)
    brand = Column(String(255), nullable=True)
    category = Column(String(100), nullable=True)
    sub_category = Column(String(100), nullable=True)
    image_url = Column(Text, nullable=True)
    serving_size = Column(Numeric(10, 2), nullable=True)
    serving_unit = Column(String(20), nullable=True)
    data_source = Column(String(30), default="open_food_facts", nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)
    off_id = Column(String(255), nullable=True)
    off_url = Column(Text, nullable=True)
    data_completeness_score = Column(Numeric(5, 2), nullable=True)
    
    # Raw JSON payload from OFF or other sources for auditing
    raw_payload = Column(JSON, default=dict, nullable=True)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    nutrition_facts = relationship("NutritionFact", back_populates="product", cascade="all, delete-orphan")
    ingredients = relationship("ProductIngredient", back_populates="product", cascade="all, delete-orphan")


class NutritionFact(Base):
    __tablename__ = "nutrition_facts"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    product_id = Column(String(36), ForeignKey("products.id", ondelete="CASCADE"), nullable=False, index=True)
    
    per_100g = Column(Boolean, default=True, nullable=False)
    per_serving = Column(Boolean, default=False, nullable=False)

    # Energy
    calories = Column(Numeric(10, 2), nullable=True) # kcal
    energy_kj = Column(Numeric(10, 2), nullable=True) # kJ

    # Macronutrients (grams)
    protein = Column(Numeric(10, 2), nullable=True)
    carbohydrates = Column(Numeric(10, 2), nullable=True)
    sugar = Column(Numeric(10, 2), nullable=True)
    added_sugar = Column(Numeric(10, 2), nullable=True)
    dietary_fiber = Column(Numeric(10, 2), nullable=True)
    total_fat = Column(Numeric(10, 2), nullable=True)
    saturated_fat = Column(Numeric(10, 2), nullable=True)
    trans_fat = Column(Numeric(10, 2), nullable=True)

    # Micronutrients (mg unless noted)
    cholesterol = Column(Numeric(10, 2), nullable=True)
    sodium = Column(Numeric(10, 2), nullable=True) # mg
    salt = Column(Numeric(10, 2), nullable=True)   # g
    potassium = Column(Numeric(10, 2), nullable=True)

    # Vitamins & Minerals
    vitamin_a = Column(Numeric(10, 2), nullable=True)
    vitamin_c = Column(Numeric(10, 2), nullable=True)
    calcium = Column(Numeric(10, 2), nullable=True)
    iron = Column(Numeric(10, 2), nullable=True)

    data_source = Column(String(30), default="open_food_facts", nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    product = relationship("Product", back_populates="nutrition_facts")


class ProductIngredient(Base):
    __tablename__ = "ingredients"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    product_id = Column(String(36), ForeignKey("products.id", ondelete="CASCADE"), nullable=False, index=True)
    raw_text = Column(Text, nullable=True)
    name = Column(String(255), nullable=True)
    clean_name = Column(String(255), nullable=True)
    percent = Column(Numeric(5, 2), nullable=True)
    is_additive = Column(Boolean, default=False, nullable=False)
    e_number = Column(String(20), nullable=True)
    is_allergen = Column(Boolean, default=False, nullable=False)
    allergen_category = Column(String(100), nullable=True)
    sort_order = Column(Integer, default=0, nullable=False)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    product = relationship("Product", back_populates="ingredients")
