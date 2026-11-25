"""
Healthier Food Alternatives & Product Recommendation Engine.
Discovers healthier replacements from verified dataset products based on lower processing (NOVA),
reduced sugar, lower sodium, and lower saturated fat.
"""

import os
import joblib
from typing import List, Dict, Any, Optional

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_PATH = os.path.join(BASE_DIR, "ml", "models", "products_index.joblib")

_products_cache = None

def get_products_index() -> List[Dict[str, Any]]:
    global _products_cache
    if _products_cache is None:
        if os.path.exists(INDEX_PATH):
            _products_cache = joblib.load(INDEX_PATH)
        else:
            _products_cache = []
    return _products_cache

def find_healthier_alternatives(
    target_barcode: str,
    target_category: Optional[str] = None,
    target_nova: int = 4,
    target_sugars: Optional[float] = None,
    target_sodium: Optional[float] = None,
    target_sat_fat: Optional[float] = None,
    max_results: int = 5
) -> List[Dict[str, Any]]:
    """
    Identifies candidate products in the verified dataset with lower processing levels
    and improved nutrient metrics.
    """
    index = get_products_index()
    if not index:
        return []

    candidates = []

    # Category tokens for matching
    cat_tokens = []
    if target_category:
        cat_tokens = [c.strip().lower() for c in target_category.split(",") if len(c.strip()) > 2]

    for item in index:
        code = item.get("code")
        if code == target_barcode:
            continue

        item_nova = item.get("nova_group")
        # Preference to lower NOVA group
        if item_nova is None or item_nova > target_nova:
            continue

        item_cats = (item.get("categories") or "").lower()
        item_nutriments = item.get("nutriments", {})

        # Compute category relevance bonus
        is_relevant = False
        if cat_tokens:
            for token in cat_tokens:
                if token in item_cats:
                    is_relevant = True
                    break
        else:
            # Fallback if no category declared: accept products with lower processing
            is_relevant = True

        if not is_relevant:
            continue

        # Nutritional improvements
        item_sugars = item_nutriments.get("sugars")
        item_sodium = item_nutriments.get("sodium")
        item_sat_fat = item_nutriments.get("saturated-fat")

        reasons = []
        if item_nova < target_nova:
            reasons.append(f"Less ultra-processed (NOVA {item_nova} vs NOVA {target_nova})")

        if target_sugars is not None and item_sugars is not None and item_sugars < target_sugars:
            reasons.append(f"Lower sugars ({item_sugars:.1f}g vs {target_sugars:.1f}g)")

        if target_sodium is not None and item_sodium is not None and item_sodium < target_sodium:
            reasons.append(f"Lower sodium ({item_sodium*1000:.0f}mg vs {target_sodium*1000:.0f}mg)")

        if target_sat_fat is not None and item_sat_fat is not None and item_sat_fat < target_sat_fat:
            reasons.append(f"Lower saturated fat ({item_sat_fat:.1f}g vs {target_sat_fat:.1f}g)")

        if reasons:
            candidates.append({
                "barcode": code,
                "name": item.get("name") or f"Product {code}",
                "brand": item.get("brand") or "Unknown producer",
                "categories": item.get("categories"),
                "nova_group": item_nova,
                "nutriments": item_nutriments,
                "recommendation_reasons": reasons,
                "improvement_score": len(reasons) + (target_nova - item_nova)
            })

    # Sort candidates by improvement score
    candidates.sort(key=lambda x: x["improvement_score"], reverse=True)
    return candidates[:max_results]
