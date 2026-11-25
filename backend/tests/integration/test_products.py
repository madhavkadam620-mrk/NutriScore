import pytest
from unittest.mock import patch, AsyncMock
from app.models.product import Product, NutritionFact, ProductIngredient
from app.services.open_food_facts import OpenFoodFactsClient

# Mock sample product response from Open Food Facts API v2
MOCK_OFF_NUTELLA = {
    "id": "3017620422003",
    "product_name": "Nutella Hazelnut Spread",
    "brands": "Ferrero",
    "categories": "Spreads, Sweet spreads",
    "image_front_url": "https://images.openfoodfacts.org/images/products/301/762/042/2003/front_en.jpg",
    "serving_size": "15 g",
    "ingredients_text": "Sugar, Palm Oil, Hazelnuts (13%), Skimmed Milk Powder (8.7%), Fat-Reduced Cocoa (7.4%), Emulsifier: Lecithins (Soya), Vanillin.",
    "allergens_tags": ["en:nuts", "en:soybeans", "en:milk"],
    "additives_tags": ["en:e322"],
    "ingredients": [
        {"text": "Sugar", "percent_estimate": 55.0},
        {"text": "Palm Oil", "percent_estimate": 20.0},
        {"text": "Hazelnuts", "percent_estimate": 13.0},
        {"text": "Lecithins", "id": "en:e322", "percent_estimate": 0.5},
    ],
    "nutriments": {
        "energy-kcal_100g": 539,
        "energy-kj_100g": 2252,
        "proteins_100g": 6.3,
        "carbohydrates_100g": 57.5,
        "sugars_100g": 56.3,
        "fat_100g": 30.9,
        "saturated-fat_100g": 10.6,
        "salt_100g": 0.107,
        "sodium_100g": 0.0428,
        "fiber_100g": 3.0,
        "calcium_100g": 0.1,
    },
}

MOCK_OFF_INCOMPLETE_PRODUCT = {
    "id": "8901234567890",
    "product_name": "Incomplete Biscuit Sample",
    "brands": "Generic Brand",
    "nutriments": {
        "energy-kcal_100g": 450,
        # Intentionally missing protein, sugar, sodium to test null handling
    },
}

def test_qr_content_parsing_heuristics():
    # 1. Plain barcode digits
    res1 = OpenFoodFactsClient.parse_qr_content("3017620422003")
    assert res1["is_supported_food_identifier"] is True
    assert res1["extracted_barcode"] == "3017620422003"
    assert res1["source_type"] == "gtin_barcode"

    # 2. Open Food Facts URL
    res2 = OpenFoodFactsClient.parse_qr_content("https://world.openfoodfacts.org/product/7394376616037")
    assert res2["is_supported_food_identifier"] is True
    assert res2["extracted_barcode"] == "7394376616037"
    assert res2["source_type"] == "openfoodfacts_url"

    # 3. GS1 Digital Link
    res3 = OpenFoodFactsClient.parse_qr_content("https://id.gs1.org/01/03017620422003/10/ABC")
    assert res3["is_supported_food_identifier"] is True
    assert res3["extracted_barcode"] == "3017620422003"

    # 4. Arbitrary untrusted URL
    res4 = OpenFoodFactsClient.parse_qr_content("https://malicious-site.com/login?token=abc")
    assert res4["is_supported_food_identifier"] is False
    assert res4["extracted_barcode"] is None
    assert res4["source_type"] == "unsupported"

def test_fetch_product_by_barcode_mocked_success(client, db):
    with patch("app.services.open_food_facts.OpenFoodFactsClient.fetch_product_by_barcode", new_callable=AsyncMock) as mock_fetch:
        mock_fetch.return_value = MOCK_OFF_NUTELLA

        response = client.get("/api/v1/products/3017620422003")
        assert response.status_code == 200
        data = response.json()

        assert data["barcode"] == "3017620422003"
        assert data["name"] == "Nutella Hazelnut Spread"
        assert data["brand"] == "Ferrero"
        assert data["serving_size"] == 15.0
        assert data["serving_unit"] == "g"
        assert len(data["nutrition_facts"]) == 1
        
        nf = data["nutrition_facts"][0]
        assert nf["calories"] == 539.0
        assert nf["sugar"] == 56.3
        assert nf["saturated_fat"] == 10.6
        assert nf["sodium"] == 42.8  # Normalized to mg

        assert len(data["ingredients"]) == 4
        assert "Nuts" in data["allergens"] or "nuts" in [a.lower() for a in data["allergens"]]

def test_fetch_product_not_found_returns_404(client, db):
    with patch("app.services.open_food_facts.OpenFoodFactsClient.fetch_product_by_barcode", new_callable=AsyncMock) as mock_fetch:
        mock_fetch.return_value = None

        response = client.get("/api/v1/products/0000000000000")
        assert response.status_code == 404
        assert "No packaged food product found" in response.json()["detail"]

def test_fetch_product_incomplete_nutritional_values_null_preserved(client, db):
    with patch("app.services.open_food_facts.OpenFoodFactsClient.fetch_product_by_barcode", new_callable=AsyncMock) as mock_fetch:
        mock_fetch.return_value = MOCK_OFF_INCOMPLETE_PRODUCT

        response = client.get("/api/v1/products/8901234567890")
        assert response.status_code == 200
        data = response.json()

        nf = data["nutrition_facts"][0]
        assert nf["calories"] == 450.0
        # Missing values MUST be null and never fabricated
        assert nf["protein"] is None
        assert nf["sugar"] is None
        assert nf["sodium"] is None

def test_fetch_product_timeout_gateway_error(client, db):
    with patch("app.services.open_food_facts.OpenFoodFactsClient.fetch_product_by_barcode", side_effect=TimeoutError("OFF timed out")):
        response = client.get("/api/v1/products/3017620422003")
        assert response.status_code == 504
        assert "timed out" in response.json()["detail"]

def test_invalid_barcode_rejected(client, db):
    response = client.get("/api/v1/products/invalid-non-digits")
    assert response.status_code == 400

def test_salt_to_sodium_derivation_when_sodium_missing(client, db):
    mock_salt_only = {
        "id": "7613035777777",
        "product_name": "Crackers with Salt Only",
        "nutriments": {
            "energy-kcal_100g": 400,
            "salt_100g": 1.25, # sodium missing, should convert to 500 mg (1.25 / 2.5 * 1000)
        },
    }
    with patch("app.services.open_food_facts.OpenFoodFactsClient.fetch_product_by_barcode", new_callable=AsyncMock) as mock_fetch:
        mock_fetch.return_value = mock_salt_only

        response = client.get("/api/v1/products/7613035777777")
        assert response.status_code == 200
        data = response.json()
        nf = data["nutrition_facts"][0]
        assert nf["salt"] == 1.25
        assert nf["sodium"] == 500.0

def test_cache_first_database_lookup(client, db):
    # First request fetches and saves to DB
    with patch("app.services.open_food_facts.OpenFoodFactsClient.fetch_product_by_barcode", new_callable=AsyncMock) as mock_fetch:
        mock_fetch.return_value = MOCK_OFF_NUTELLA

        resp1 = client.get("/api/v1/products/3017620422003")
        assert resp1.status_code == 200
        assert mock_fetch.call_count == 1

    # Second request must hit DB without calling OpenFoodFactsClient
    with patch("app.services.open_food_facts.OpenFoodFactsClient.fetch_product_by_barcode", new_callable=AsyncMock) as mock_fetch2:
        resp2 = client.get("/api/v1/products/3017620422003")
        assert resp2.status_code == 200
        assert mock_fetch2.call_count == 0
        assert resp2.json()["name"] == "Nutella Hazelnut Spread"

def test_parse_qr_endpoint(client):
    response = client.post("/api/v1/products/parse-qr", json={"content": "https://id.gs1.org/01/03017620422003/10/XYZ"})
    assert response.status_code == 200
    data = response.json()
    assert data["is_supported_food_identifier"] is True
    assert data["extracted_barcode"] == "3017620422003"
    assert data["source_type"] == "gs1_digital_link"

def test_database_session_rollback_on_error():
    """Verifies that database session properly rolls back and closes when an exception occurs."""
    from unittest.mock import patch
    from app.core.database import get_db
    gen = get_db()
    session = next(gen)
    with patch.object(session, "rollback", wraps=session.rollback) as mock_rollback, \
         patch.object(session, "close", wraps=session.close) as mock_close:
        try:
            gen.throw(ValueError("Simulated route error"))
        except ValueError:
            pass
        mock_rollback.assert_called_once()
        mock_close.assert_called_once()
