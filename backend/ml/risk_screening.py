"""
Nutritional Risk Profiling & Screening Engine.
Implements evidence-based thresholds (WHO / UK FSA Front-of-pack traffic light standards)
to transparently categorize Energy, Sugars, Saturated Fat, and Sodium into Low, Moderate, and High risks.
"""

from typing import Dict, Any, Optional

# Standard UK FSA / WHO Front-of-Pack threshold guidelines per 100g of solids
# Low (Green), Moderate (Amber), High (Red)
NUTRIENT_THRESHOLDS_PER_100G = {
    "sugars": {
        "low_max": 5.0,     # <= 5.0g per 100g is Low
        "mod_max": 22.5,    # > 5.0g and <= 22.5g is Moderate, > 22.5g is High
        "unit": "g"
    },
    "saturated_fat": {
        "low_max": 1.5,
        "mod_max": 5.0,
        "unit": "g"
    },
    "total_fat": {
        "low_max": 3.0,
        "mod_max": 17.5,
        "unit": "g"
    },
    "sodium": {
        "low_max": 120.0,   # mg per 100g (equivalent to 0.3g salt)
        "mod_max": 600.0,   # mg per 100g (equivalent to 1.5g salt)
        "unit": "mg"
    },
    "energy_kcal": {
        "low_max": 150.0,
        "mod_max": 400.0,
        "unit": "kcal"
    }
}

def screen_nutritional_risks(nutrition_facts: Dict[str, Optional[float]]) -> Dict[str, Any]:
    """
    Evaluates verified declared nutrients against nutritional reference benchmarks.
    """
    screenings = {}
    high_risk_count = 0

    # 1. Sugars
    sugars_val = nutrition_facts.get("sugar")
    if sugars_val is not None:
        if sugars_val <= NUTRIENT_THRESHOLDS_PER_100G["sugars"]["low_max"]:
            lvl, color = "Low", "emerald"
        elif sugars_val <= NUTRIENT_THRESHOLDS_PER_100G["sugars"]["mod_max"]:
            lvl, color = "Moderate", "amber"
        else:
            lvl, color = "High", "red"
            high_risk_count += 1
        screenings["sugars"] = {
            "value": sugars_val,
            "unit": "g",
            "level": lvl,
            "color": color,
            "interpretation": f"{lvl} sugar concentration ({sugars_val}g / 100g)."
        }

    # 2. Saturated Fat
    sat_fat_val = nutrition_facts.get("saturated_fat")
    if sat_fat_val is not None:
        if sat_fat_val <= NUTRIENT_THRESHOLDS_PER_100G["saturated_fat"]["low_max"]:
            lvl, color = "Low", "emerald"
        elif sat_fat_val <= NUTRIENT_THRESHOLDS_PER_100G["saturated_fat"]["mod_max"]:
            lvl, color = "Moderate", "amber"
        else:
            lvl, color = "High", "red"
            high_risk_count += 1
        screenings["saturated_fat"] = {
            "value": sat_fat_val,
            "unit": "g",
            "level": lvl,
            "color": color,
            "interpretation": f"{lvl} saturated fat concentration ({sat_fat_val}g / 100g)."
        }

    # 3. Sodium (ensure mg comparison)
    sodium_val = nutrition_facts.get("sodium")
    if sodium_val is not None:
        if sodium_val <= NUTRIENT_THRESHOLDS_PER_100G["sodium"]["low_max"]:
            lvl, color = "Low", "emerald"
        elif sodium_val <= NUTRIENT_THRESHOLDS_PER_100G["sodium"]["mod_max"]:
            lvl, color = "Moderate", "amber"
        else:
            lvl, color = "High", "red"
            high_risk_count += 1
        screenings["sodium"] = {
            "value": sodium_val,
            "unit": "mg",
            "level": lvl,
            "color": color,
            "interpretation": f"{lvl} sodium concentration ({sodium_val}mg / 100g)."
        }

    # 4. Energy Kcal
    calories_val = nutrition_facts.get("calories")
    if calories_val is not None:
        if calories_val <= NUTRIENT_THRESHOLDS_PER_100G["energy_kcal"]["low_max"]:
            lvl, color = "Low", "emerald"
        elif calories_val <= NUTRIENT_THRESHOLDS_PER_100G["energy_kcal"]["mod_max"]:
            lvl, color = "Moderate", "amber"
        else:
            lvl, color = "High", "red"
        screenings["energy"] = {
            "value": calories_val,
            "unit": "kcal",
            "level": lvl,
            "color": color,
            "interpretation": f"{lvl} caloric density ({calories_val} kcal / 100g)."
        }

    # Overall Summary
    if high_risk_count >= 2:
        overall_summary = "Elevated Nutritional Risk (Multiple critical nutrients in High threshold)"
        badge_variant = "danger"
    elif high_risk_count == 1:
        overall_summary = "Moderate Nutritional Risk (One critical nutrient in High threshold)"
        badge_variant = "warning"
    elif any(nutrition_facts.get(k) is None for k in ("sugar", "saturated_fat", "sodium")):
        overall_summary = "Incomplete nutrient data; risk cannot be fully assessed"
        badge_variant = "warning"
    else:
        overall_summary = "Favorable Nutritional Profile (No critical nutrients in High threshold)"
        badge_variant = "success"

    return {
        "nutrient_screenings": screenings,
        "high_risk_factors_count": high_risk_count,
        "overall_summary": overall_summary,
        "badge_variant": badge_variant,
        "scientific_disclaimer": "Thresholds based on UK FSA and WHO front-of-pack guidelines. This is an informational screening and does not constitute clinical medical diagnosis."
    }
