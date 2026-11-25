from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

class NutritionFactOut(BaseModel):
    id: Optional[str] = None
    per_100g: bool = True
    per_serving: bool = False
    
    # Energy
    calories: Optional[float] = None
    energy_kj: Optional[float] = None
    
    # Macronutrients (grams)
    protein: Optional[float] = None
    carbohydrates: Optional[float] = None
    sugar: Optional[float] = None
    added_sugar: Optional[float] = None
    dietary_fiber: Optional[float] = None
    total_fat: Optional[float] = None
    saturated_fat: Optional[float] = None
    trans_fat: Optional[float] = None
    
    # Micronutrients (mg / g)
    sodium: Optional[float] = None # mg
    salt: Optional[float] = None   # g
    cholesterol: Optional[float] = None
    potassium: Optional[float] = None
    
    # Minerals/Vitamins
    vitamin_a: Optional[float] = None
    vitamin_c: Optional[float] = None
    calcium: Optional[float] = None
    iron: Optional[float] = None
    
    data_source: str = "open_food_facts"

    class Config:
        from_attributes = True

class IngredientOut(BaseModel):
    id: Optional[str] = None
    name: Optional[str] = None
    clean_name: Optional[str] = None
    percent: Optional[float] = None
    is_additive: bool = False
    e_number: Optional[str] = None
    is_allergen: bool = False
    allergen_category: Optional[str] = None
    sort_order: int = 0

    class Config:
        from_attributes = True

class ProductOut(BaseModel):
    id: str
    barcode: Optional[str] = None
    name: str
    brand: Optional[str] = None
    category: Optional[str] = None
    sub_category: Optional[str] = None
    image_url: Optional[str] = None
    serving_size: Optional[float] = None
    serving_unit: Optional[str] = None
    data_source: str = "open_food_facts"
    is_verified: bool = False
    off_id: Optional[str] = None
    off_url: Optional[str] = None
    data_completeness_score: Optional[float] = None
    raw_ingredient_text: Optional[str] = None
    
    nutrition_facts: List[NutritionFactOut] = Field(default_factory=list)
    ingredients: List[IngredientOut] = Field(default_factory=list)
    allergens: List[str] = Field(default_factory=list)
    additives: List[Dict[str, Any]] = Field(default_factory=list)

    class Config:
        from_attributes = True

class BarcodeLookupRequest(BaseModel):
    barcode: str = Field(..., min_length=3, max_length=50)

class QRParsingResponse(BaseModel):
    raw_content: str
    extracted_barcode: Optional[str] = None
    is_supported_food_identifier: bool = False
    source_type: str = "unknown" # e.g. "ean13", "upc", "openfoodfacts_url", "gs1_digital_link", "unsupported"
