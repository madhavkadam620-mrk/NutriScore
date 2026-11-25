import pytest
from fastapi.testclient import TestClient
import joblib
import os

def test_ml_predict_uses_gradient_boosting_and_real_shap(client: TestClient):
    payload = {
        "energy_kcal": 539.0,
        "proteins": 6.3,
        "carbohydrates": 57.5,
        "fat": 30.9,
        "sugars": 56.3,
        "saturated_fat": 10.6,
        "fiber": 3.0,
        "sodium": 42.0 # mg
    }
    response = client.post("/api/v1/ml/predict", json=payload)
    assert response.status_code == 200
    data = response.json()
    
    # 1. Primary Model is Gradient Boosting
    assert data["model_version"] == "Gradient Boosting"
    assert data["predicted_nova_group"] in [1, 2, 3, 4]
    
    # 2. Confidence is explicitly labeled as uncalibrated model probability
    assert "Model Probability" in data["confidence_label"]
    assert 0.0 <= data["confidence_score"] <= 1.0
    
    # 3. Model limitations are disclosed
    assert "Gradient Boosting" in data["model_limitations"]
    assert "NOVA 2" in data["model_limitations"]
    
    # 4. SHAP Explanation corresponds directly to Gradient Boosting
    assert "Gradient Boosting" in data["explanation_method"]
    assert data["explanation_status"] in ["computed_successfully", "unavailable"]
    if data["explanation_status"] == "computed_successfully":
        assert len(data["shap_contributions"]) == 8
        # Ensure values are non-zero real floating point numbers
        assert any(c["contribution"] != 0.0 for c in data["shap_contributions"])

def test_model_artifact_matches_api_primary_model():
    model_path = os.path.join("backend", "ml", "models", "nova_classifier.joblib")
    if not os.path.exists(model_path):
        model_path = os.path.join("ml", "models", "nova_classifier.joblib")
    artifact = joblib.load(model_path)
    
    # Primary model in artifact MUST be Gradient Boosting
    assert artifact["model_name"] == "Gradient Boosting"
    clf_step = artifact["model"].named_steps["clf"]
    assert "GradientBoosting" in clf_step.__class__.__name__
    
    # Random Forest is preserved as comparison model
    assert "rf_model" in artifact
    rf_step = artifact["rf_model"].named_steps["clf"]
    assert "RandomForest" in rf_step.__class__.__name__

def test_model_comparison_endpoint(client: TestClient):
    response = client.get("/api/v1/ml/model-comparison")
    assert response.status_code == 200
    data = response.json()
    assert data["primary_model"] == "Gradient Boosting"
    assert data["comparison_model"] == "Random Forest"
    assert data["primary_model_metrics"]["accuracy"] > data["comparison_model_metrics"]["accuracy"]
    assert data["comparison_model_metrics"]["nova_2_recall"] > data["primary_model_metrics"]["nova_2_recall"]

def test_ml_predict_with_missing_nutrients_handled(client: TestClient):
    payload = {
        "energy_kcal": 120.0,
        "proteins": 3.0,
        "carbohydrates": 20.0,
        "fat": 1.0,
        "sugars": 15.0
    }
    response = client.post("/api/v1/ml/predict", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["predicted_nova_group"] in [1, 2, 3, 4]
    assert "fiber" in data["missing_features"]
    assert "sodium" in data["missing_features"]

def test_recommendation_data_source_transparency(client: TestClient):
    response = client.get("/api/v1/ml/alternatives/3017620422003?nova=4")
    assert response.status_code == 200
    data = response.json()
    assert "7,301" in data["data_source_note"]
    assert "crowdsourced" in data["data_source_note"].lower()
    assert "not independently verified" in data["data_source_note"].lower()

def test_risk_screening_endpoint(client: TestClient):
    payload = {
        "sugar": 35.0,
        "saturated_fat": 12.0,
        "sodium": 800.0,
        "calories": 500.0
    }
    response = client.post("/api/v1/ml/risk-screening", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["high_risk_factors_count"] >= 3

def test_ingredient_intelligence_endpoint(client: TestClient):
    payload = {
        "ingredients_text": "Sugar, Palm oil, Hazelnuts (13%), Skimmed milk powder, Lecithins (soya), Vanillin.",
        "allergens": ["Milk", "Soy"],
        "additives": ["E322"]
    }
    response = client.post("/api/v1/ml/ingredient-intelligence", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert len(data["identified_upf_markers"]) >= 1

def test_assistant_query_endpoint(client: TestClient):
    payload = {
        "query": "Is this product high in sugar?",
        "product_context": {
            "name": "Sample Chocolate Biscuit",
            "nutrition_facts": {"sugar": 38.0, "calories": 480.0},
            "nova_group": 4
        }
    }
    response = client.post("/api/v1/ml/assistant-query", json=payload)
    assert response.status_code == 200
    assert "high" in response.json()["answer"].lower()
