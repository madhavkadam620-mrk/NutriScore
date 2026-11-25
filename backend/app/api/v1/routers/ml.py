import os
import joblib
import numpy as np
import shap
from typing import Optional, List
from fastapi import APIRouter, HTTPException, status, UploadFile, File
from app.schemas.ml import (
    MLPredictionInput, RiskScreeningInput, IngredientInput,
    MLPredictionOutput,
    SHAPFeatureContribution,
    RiskScreeningOutput,
    AlternativesResponse,
    AlternativeProductItem,
    AssistantQueryRequest,
    AssistantQueryResponse
)
from ml.ingredient_intelligence import analyze_ingredients
from ml.risk_screening import screen_nutritional_risks
from ml.recommendation_engine import find_healthier_alternatives
from ml.ocr_engine import extract_label_information
from ml.assistant_engine import answer_product_question

router = APIRouter()

ROUTER_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.abspath(os.path.join(ROUTER_DIR, "..", "..", "..", ".."))
MODEL_PATH = os.path.join(BACKEND_DIR, "ml", "models", "nova_classifier.joblib")

_model_artifact = None
_shap_explainer = None

# Representative, fixed background matrix covering diverse nutrient profiles for model-agnostic SHAP
BACKGROUND_SAMPLES = np.array([
    [150.0, 2.0, 20.0, 5.0, 5.0, 1.0, 2.0, 0.1],     # Low cal snack
    [350.0, 8.0, 50.0, 12.0, 15.0, 4.0, 3.0, 0.3],   # Baked item
    [500.0, 6.0, 60.0, 25.0, 30.0, 10.0, 1.0, 0.5],  # Confectionery
    [800.0, 0.0, 0.0, 90.0, 0.0, 50.0, 0.0, 0.0],    # Culinary oil (NOVA 2)
    [200.0, 10.0, 30.0, 2.0, 2.0, 0.5, 5.0, 0.2],    # Grain/Legume (NOVA 1)
    [50.0, 1.0, 10.0, 0.2, 8.0, 0.1, 1.5, 0.01],     # Fruit/Veggie (NOVA 1)
    [450.0, 15.0, 40.0, 20.0, 5.0, 8.0, 6.0, 0.8],   # Savory processed (NOVA 3)
    [300.0, 4.0, 70.0, 2.0, 40.0, 0.5, 1.0, 0.15],   # Sweet beverage / syrup
    [600.0, 25.0, 10.0, 50.0, 2.0, 15.0, 8.0, 0.05], # Nuts/Seeds (NOVA 1)
    [90.0, 0.5, 20.0, 0.1, 18.0, 0.0, 0.5, 0.02]     # Packaged juice (NOVA 3/4)
], dtype=float)

def get_model_artifact():
    global _model_artifact, _shap_explainer
    if _model_artifact is None:
        if os.path.exists(MODEL_PATH):
            _model_artifact = joblib.load(MODEL_PATH)
            # Initialize model-agnostic SHAP explainer on the EXACT primary model (Gradient Boosting)
            primary_model = _model_artifact["model"]
            try:
                _shap_explainer = shap.Explainer(primary_model.predict_proba, BACKGROUND_SAMPLES)
            except Exception as e:
                _shap_explainer = None
        else:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Trained ML model artifact not found. Run training pipeline first."
            )
    return _model_artifact

NOVA_DESCRIPTIONS = {
    1: "NOVA 1: Unprocessed / Minimally Processed Foods",
    2: "NOVA 2: Processed Culinary Ingredients",
    3: "NOVA 3: Processed Foods",
    4: "NOVA 4: Ultra-Processed Foods & Beverages"
}

@router.post("/predict", response_model=MLPredictionOutput)
def predict_nova_group(payload: MLPredictionInput):
    artifact = get_model_artifact()
    # Primary model is Gradient Boosting
    primary_model = artifact["model"]
    feature_names = artifact["features"]
    model_name = artifact.get("model_name", "Gradient Boosting")

    # Convert mg sodium to g if necessary
    sod = payload.sodium
    if sod is not None: # API contract: mg per 100g
        sod = sod / 1000.0

    raw_values = [
        payload.energy_kcal,
        payload.proteins,
        payload.carbohydrates,
        payload.fat,
        payload.sugars,
        payload.saturated_fat,
        payload.fiber,
        sod
    ]

    missing = [feature_names[i] for i, v in enumerate(raw_values) if v is None]
    
    if all(v is None for v in raw_values):
        raise HTTPException(status_code=422, detail="At least one declared nutrient is required.")
    # Feature vector
    X = np.array([raw_values], dtype=float)

    # 1. Prediction with Primary Model (Gradient Boosting)
    pred_class = int(primary_model.predict(X)[0])
    
    probs_dict = {}
    conf = 0.50
    if hasattr(primary_model, "predict_proba"):
        probs = primary_model.predict_proba(X)[0]
        for c, p in zip(primary_model.classes_, probs):
            probs_dict[f"NOVA {c}"] = float(round(p, 4))
        conf = float(round(max(probs), 4))
    else:
        probs_dict = {f"NOVA {c}": 0.25 for c in [1, 2, 3, 4]}

    # 2. SHAP Explanation on the exact primary model (Gradient Boosting)
    contributions: List[SHAPFeatureContribution] = []
    explanation_status = "unavailable"
    explanation_method = "SHAP Permutation Explainer (Model-Agnostic on Gradient Boosting)"

    global _shap_explainer
    if _shap_explainer is not None:
        try:
            shap_result = _shap_explainer(X)
            # Output values shape: (1, n_features, n_classes)
            # Map predicted class to 0-indexed column
            class_idx = max(0, min(3, pred_class - 1))
            
            if hasattr(shap_result, "values") and shap_result.values.ndim == 3:
                vals_for_class = shap_result.values[0, :, class_idx]
                for feat, val in zip(feature_names, vals_for_class):
                    contributions.append(SHAPFeatureContribution(
                        feature=feat.title(),
                        contribution=float(round(val, 4)),
                        direction="increases_risk" if val > 0 else "decreases_risk"
                    ))
                # Sort by magnitude of contribution
                contributions.sort(key=lambda c: abs(c.contribution), reverse=True)
                explanation_status = "computed_successfully"
        except Exception as e:
            # Under Project Rules: Never fabricate fallback SHAP numbers.
            # Return empty contributions with honest status.
            contributions = []
            explanation_status = f"computation_error: {str(e)}"
    else:
        explanation_status = "explainer_uninitialized"

    model_limitations = (
        "Gradient Boosting achieves top macro F1 (0.6332) and overall accuracy (74.61%), but exhibits "
        "class-imbalance sensitivity on minority groups (NOVA 2 recall is 50.0% vs 94.1% in Random Forest). "
        "Confidence is reported as raw uncalibrated multi-class probability. Predictions must be verified "
        "against physical ingredient declarations."
    )

    return MLPredictionOutput(
        predicted_nova_group=pred_class,
        predicted_nova_label=NOVA_DESCRIPTIONS.get(pred_class, f"NOVA {pred_class}"),
        confidence_score=conf,
        confidence_label="Model Probability (Uncalibrated Multi-class Softmax/Probability)",
        class_probabilities=probs_dict,
        model_version=model_name,
        explanation_method=explanation_method,
        explanation_status=explanation_status,
        shap_contributions=contributions,
        missing_features=missing,
        prediction_status="Prediction succeeded with Gradient Boosting primary model.",
        model_limitations=model_limitations
    )

@router.get("/model-comparison")
def get_model_comparison():
    """
    Returns empirical benchmark metrics comparing Gradient Boosting (primary) vs Random Forest (balanced comparator).
    """
    return {
        "primary_model": "Gradient Boosting",
        "primary_model_metrics": {
            "accuracy": 0.7461,
            "macro_f1": 0.6332,
            "balanced_accuracy": 0.5752,
            "nova_2_recall": 0.5000,
            "nova_2_precision": 0.8644
        },
        "comparison_model": "Random Forest",
        "comparison_model_metrics": {
            "accuracy": 0.7009,
            "macro_f1": 0.6066,
            "balanced_accuracy": 0.6762,
            "nova_2_recall": 0.9412,
            "nova_2_precision": 0.2972
        },
        "tradeoff_analysis": (
            "Gradient Boosting provides higher overall predictive precision and superior macro F1. "
            "Random Forest incorporates class-weight balancing which maximizes minority recall (NOVA 2 recall: 94.1%), "
            "at the expense of lower precision (29.7%) due to false positive assignment from other classes."
        )
    }

@router.post("/risk-screening", response_model=RiskScreeningOutput)
def get_risk_screening(payload: RiskScreeningInput):
    screenings = screen_nutritional_risks(payload.model_dump())
    return RiskScreeningOutput(**screenings)

@router.post("/ingredient-intelligence")
def get_ingredient_intelligence(payload: IngredientInput):
    raw_text = payload.ingredients_text
    allergens = payload.allergens
    additives = payload.additives
    return analyze_ingredients(raw_text, allergens, additives)

@router.get("/alternatives/{barcode}", response_model=AlternativesResponse)
def get_alternatives(
    barcode: str,
    category: Optional[str] = None,
    nova: int = 4,
    sugars: Optional[float] = None,
    sodium: Optional[float] = None,
    saturated_fat: Optional[float] = None,
):
    alts = find_healthier_alternatives(
        target_barcode=barcode,
        target_category=category,
        target_nova=nova,
        target_sugars=sugars,
        target_sodium=sodium,
        target_sat_fat=saturated_fat,
    )
    return AlternativesResponse(
        target_barcode=barcode,
        data_source_note="7,301 NOVA-labelled Open Food Facts product records (crowdsourced, not independently verified or laboratory-tested).",
        alternatives=[AlternativeProductItem(**a) for a in alts]
    )

@router.post("/ocr-scan")
async def scan_label_ocr(file: UploadFile = File(...)):
    from starlette.concurrency import run_in_threadpool
    contents = await file.read(10 * 1024 * 1024 + 1)
    await file.close()
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image exceeds 10 MB.")
    try:
        return await run_in_threadpool(extract_label_information, contents)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

@router.post("/assistant-query", response_model=AssistantQueryResponse)
def ask_assistant(payload: AssistantQueryRequest):
    ans = answer_product_question(payload.query, payload.product_context)
    return AssistantQueryResponse(answer=ans)
