"""
Ingredient Analysis & NLP Intelligence Engine.
Identifies additives, E-numbers, ultra-processing markers, added sugars, and allergens.
"""

import re
from typing import Dict, List, Any

# Knowledge base of markers for ultra-processing (NOVA 4)
UPF_INGREDIENT_MARKERS = {
    "high fructose corn syrup": "Industrial sugar / starch hydrolysate",
    "corn syrup": "Industrial sweetener",
    "maltodextrin": "Starch hydrolysate",
    "dextrose": "Industrial refined sugar",
    "invert sugar": "Industrial refined sugar",
    "hydrogenated oil": "Hydrogenated / modified lipid",
    "partially hydrogenated": "Industrial trans-fat precursor",
    "palm oil": "Industrial refined fractionated fat",
    "soy protein isolate": "Protein isolate / fraction",
    "whey protein isolate": "Industrial protein isolate",
    "casein": "Protein fraction",
    "emulsifier": "Processing additive (texture)",
    "soy lecithin": "Emulsifier",
    "lecithin": "Emulsifier",
    "mono- and diglycerides": "Industrial emulsifier",
    "polysorbate": "Synthetic surfactant / emulsifier",
    "carrageenan": "Thickener / gelling agent",
    "xanthan gum": "Industrial gum / stabilizer",
    "guar gum": "Thickener / stabilizer",
    "artificial flavor": "Aroma chemical",
    "natural flavor": "Flavor formulation",
    "flavoring": "Flavor additive",
    "monosodium glutamate": "Flavour enhancer",
    "msg": "Flavour enhancer",
    "aspartame": "Intense non-nutritive sweetener",
    "sucralose": "Intense non-nutritive sweetener",
    "acesulfame k": "Intense non-nutritive sweetener",
    "acesulfame potassium": "Intense non-nutritive sweetener",
    "sodium benzoate": "Chemical preservative",
    "potassium sorbate": "Chemical preservative",
    "sodium nitrite": "Preservative / curing agent",
    "bha": "Synthetic antioxidant",
    "bht": "Synthetic antioxidant",
    "caramel color": "Class III/IV food colouring",
}

# Added sugars catalog
ADDED_SUGARS = [
    "sugar", "cane sugar", "brown sugar", "corn syrup", "high fructose corn syrup",
    "glucose", "fructose", "maltose", "dextrose", "invert sugar", "honey", "molasses",
    "sucrose", "syrup", "fruit juice concentrate", "agave nectar"
]

# Major allergen classes recognized by international labelling directives
COMMON_ALLERGENS = {
    "milk": ["milk", "dairy", "cheese", "butter", "whey", "casein", "lactose", "yogurt"],
    "egg": ["egg", "albumin", "lysozyme", "mayonnaise"],
    "peanuts": ["peanut", "groundnut", "arachis"],
    "tree nuts": ["almond", "cashew", "walnut", "hazelnut", "pistachio", "pecan", "macadamia"],
    "soy": ["soy", "soya", "soybean", "tofu", "edamame"],
    "wheat / gluten": ["wheat", "gluten", "barley", "rye", "oats", "spelt", "semolina"],
    "fish": ["fish", "salmon", "tuna", "cod", "anchovy"],
    "crustacean shellfish": ["shrimp", "prawn", "crab", "lobster"],
    "sesame": ["sesame", "tahini"],
    "mustard": ["mustard"],
    "sulfites": ["sulfite", "sulphite", "sulfur dioxide"]
}

def analyze_ingredients(ingredients_text: str, declared_allergens: List[str] = None, declared_additives: List[str] = None) -> Dict[str, Any]:
    """
    Parses and tokenizes raw ingredients string, cross-referencing with food intelligence taxonomies.
    """
    if not ingredients_text or not ingredients_text.strip():
        return {
            "tokenized_ingredients": [],
            "identified_upf_markers": [],
            "identified_added_sugars": [],
            "detected_allergens": declared_allergens or [],
            "additives_catalog": declared_additives or [],
            "processing_risk": "Low (No ingredients parsed)"
        }

    # Clean and split into individual items
    cleaned = re.sub(r"[\(\)\[\]\{\}]", ", ", ingredients_text.lower())
    tokens = [t.strip().strip(".,:;") for t in cleaned.split(",") if len(t.strip()) > 1]

    identified_upf = []
    identified_sugars = []
    detected_allergens = set(declared_allergens or [])

    full_lower = ingredients_text.lower()

    # Detect UPF markers
    for marker, category in UPF_INGREDIENT_MARKERS.items():
        if re.search(r"\b" + re.escape(marker) + r"\b", full_lower):
            identified_upf.append({"marker": marker.title(), "category": category})

    # Detect Added Sugars
    for sugar in ADDED_SUGARS:
        if re.search(r"\b" + re.escape(sugar) + r"\b", full_lower):
            if sugar.title() not in identified_sugars:
                identified_sugars.append(sugar.title())

    # Detect Allergens
    for allergen_group, terms in COMMON_ALLERGENS.items():
        for term in terms:
            if re.search(r"\b" + re.escape(term) + r"\b", full_lower):
                detected_allergens.add(allergen_group.title())
                break

    # Qualitative risk classification
    if len(identified_upf) >= 3:
        risk_level = "High Ultra-Processing Indicator (Multiple industrial markers found)"
    elif len(identified_upf) >= 1:
        risk_level = "Moderate Ultra-Processing Indicator (Industrial substances detected)"
    else:
        risk_level = "Low Ultra-Processing Indicator (Whole / Culinary Ingredients)"

    return {
        "tokenized_ingredients": tokens[:30],
        "total_ingredients_count": len(tokens),
        "identified_upf_markers": identified_upf,
        "identified_added_sugars": identified_sugars,
        "detected_allergens": sorted(list(detected_allergens)),
        "additives_catalog": declared_additives or [],
        "processing_risk": risk_level
    }
