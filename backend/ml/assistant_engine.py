"""
NutriScan Contextual AI Food Assistant.
Answers user queries factually regarding product composition, NOVA classification,
additives, allergens, and healthier dietary substitutions.
"""

import re
from typing import Dict, Any, List

def answer_product_question(query: str, product_context: Dict[str, Any]) -> str:
    """
    Retrieval-augmented, domain-specific rule and contextual response generator
    that strictly avoids hallucinating facts not present in product data.
    """
    q = query.lower()
    p_name = product_context.get("name") or "this product"
    nf = product_context.get("nutrition_facts") or {}
    nova = product_context.get("nova_group") or product_context.get("predicted_nova")
    allergens = product_context.get("allergens") or []
    additives = product_context.get("additives") or []
    ingredients = product_context.get("ingredients") or []

    # 1. Sugar inquiries
    if "sugar" in q or "sweet" in q:
        sugar_val = nf.get("sugar") if nf.get("sugar") is not None else nf.get("sugars")
        if sugar_val is not None:
            status = "high" if sugar_val > 22.5 else ("moderate" if sugar_val > 5.0 else "low")
            return f"**{p_name}** contains **{sugar_val}g of sugars per 100g**, which is considered **{status}** according to WHO and UK FSA dietary thresholds (low <= 5g, high > 22.5g)."
        return f"Nutritional sugar declaration is not available in the database record for {p_name}."

    # 2. Sodium / Salt inquiries
    if "salt" in q or "sodium" in q or "blood pressure" in q or "hypertension" in q:
        sod_val = nf.get("sodium")
        if sod_val is not None:
            status = "high" if sod_val > 600 else ("moderate" if sod_val > 120 else "low")
            return f"**{p_name}** declares **{sod_val}mg of sodium per 100g** (approximately {sod_val*2.5/1000:.2f}g salt), placing it in the **{status} sodium tier**."
        return f"Sodium and salt disclosures are not present for {p_name}."

    # 3. NOVA classification / Ultra-processed inquiries
    if "nova" in q or "processed" in q or "processing" in q:
        nova_desc = {
            1: "Unprocessed or minimally processed foods (whole plants, seeds, fresh produce).",
            2: "Processed culinary ingredients (oils, butter, sugar, salt extracted directly from nature).",
            3: "Processed foods (simple preservation methods like canning or baking with 2-3 ingredients).",
            4: "Ultra-processed food and drink formulations (containing industrial formulations, isolates, or cosmetic additives)."
        }
        if nova:
            return f"**{p_name}** is categorized as **NOVA {nova}** ({nova_desc.get(nova, '')}). This indicates its degree of industrial food transformation."
        return f"NOVA group classification has not been evaluated yet for {p_name}."

    # 4. Allergen inquiries
    if "allergen" in q or "allergic" in q or "nuts" in q or "gluten" in q or "dairy" in q:
        if allergens:
            return f"Declared allergens for **{p_name}**: **{', '.join(allergens)}**. Always verify the physical package label if you have severe sensitivities."
        return f"No declared allergens were explicitly registered in the database for {p_name}."

    # 5. Additive inquiries
    if "additive" in q or "e-number" in q or "preservative" in q or "chemical" in q:
        if additives:
            add_strs = [a if isinstance(a, str) else a.get("id", str(a)) for a in additives]
            return f"**{p_name}** contains **{len(additives)} identified additive(s)**: {', '.join(add_strs)}. Additives are evaluated by food safety authorities for specific technological functions (preservation, texturizing, or coloring)."
        return f"No cosmetic or technological additives were identified in the ingredient registry for {p_name}."

    # General synthesis
    cal = nf.get("calories") or "N/A"
    protein = nf.get("protein") or "N/A"
    return f"**{p_name}** summary: Energy: {cal} kcal/100g, Protein: {protein}g, NOVA: {nova or 'Unclassified'}. Feel free to ask about its sugar content, sodium, additives, allergens, or healthy alternatives!"
