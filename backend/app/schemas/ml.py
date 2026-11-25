from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

class MLPredictionInput(BaseModel):
    barcode: Optional[str] = None
    energy_kcal: Optional[float] = Field(default=None, ge=0, allow_inf_nan=False)
    proteins: Optional[float] = Field(default=None, ge=0, allow_inf_nan=False)
    carbohydrates: Optional[float] = Field(default=None, ge=0, allow_inf_nan=False)
    fat: Optional[float] = Field(default=None, ge=0, allow_inf_nan=False)
    sugars: Optional[float] = Field(default=None, ge=0, allow_inf_nan=False)
    saturated_fat: Optional[float] = Field(default=None, ge=0, allow_inf_nan=False)
    fiber: Optional[float] = Field(default=None, ge=0, allow_inf_nan=False)
    sodium: Optional[float] = Field(default=None, ge=0, allow_inf_nan=False) # mg per 100g

class SHAPFeatureContribution(BaseModel):
    feature: str
    contribution: float
    direction: str # "increases_risk" or "decreases_risk"

class MLPredictionOutput(BaseModel):
    predicted_nova_group: int
    predicted_nova_label: str
    confidence_score: float
    confidence_label: str = "Model Probability (Uncalibrated Multi-class Softmax/Probability)"
    class_probabilities: Dict[str, float]
    model_version: str
    explanation_method: str
    explanation_status: str
    shap_contributions: List[SHAPFeatureContribution]
    missing_features: List[str]
    prediction_status: str
    model_limitations: str

class NutrientRiskItem(BaseModel):
    value: Optional[float]
    unit: str
    level: str
    color: str
    interpretation: str

class RiskScreeningOutput(BaseModel):
    nutrient_screenings: Dict[str, NutrientRiskItem]
    high_risk_factors_count: int
    overall_summary: str
    badge_variant: str
    scientific_disclaimer: str

class AlternativeProductItem(BaseModel):
    barcode: str
    name: str
    brand: str
    categories: Optional[str]
    nova_group: int
    nutriments: Dict[str, Any]
    recommendation_reasons: List[str]
    improvement_score: int

class AlternativesResponse(BaseModel):
    target_barcode: str
    data_source_note: str = "7,301 NOVA-labelled Open Food Facts product records (crowdsourced, not independently verified or laboratory-tested)."
    alternatives: List[AlternativeProductItem]

class AssistantQueryRequest(BaseModel):
    query: str
    product_context: Dict[str, Any]

class AssistantQueryResponse(BaseModel):
    answer: str
    source: str = "NutriScan Knowledge Engine"

class RiskScreeningInput(BaseModel):
    sugar: Optional[float] = Field(default=None, ge=0, allow_inf_nan=False)
    saturated_fat: Optional[float] = Field(default=None, ge=0, allow_inf_nan=False)
    sodium: Optional[float] = Field(default=None, ge=0, allow_inf_nan=False)
    calories: Optional[float] = Field(default=None, ge=0, allow_inf_nan=False)

class IngredientInput(BaseModel):
    ingredients_text: str = Field(default="", max_length=30000)
    allergens: List[str] = Field(default_factory=list)
    additives: List[Any] = Field(default_factory=list)
