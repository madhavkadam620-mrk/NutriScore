import re
import math
from typing import Optional, Dict, Any, List
from sqlalchemy.orm import Session, selectinload
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException, status
import logging

from app.models.product import Product, NutritionFact, ProductIngredient
from app.services.open_food_facts import OpenFoodFactsClient
from app.schemas.product import ProductOut, NutritionFactOut, IngredientOut

logger = logging.getLogger(__name__)

class ProductService:
    @classmethod
    async def get_or_fetch_product(cls, db: Session, barcode: str) -> ProductOut:
        clean_barcode = re.sub(r"\D", "", barcode.strip())
        if not clean_barcode:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid barcode format. Barcode must contain digits."
            )

        # 1. Check local persistent database first
        local_product = (
            db.query(Product)
            .options(selectinload(Product.nutrition_facts), selectinload(Product.ingredients))
            .filter(Product.barcode == clean_barcode)
            .first()
        )
        if local_product:
            return cls._map_to_product_out(local_product)

        # 2. Query Open Food Facts API v2
        try:
            off_data = await OpenFoodFactsClient.fetch_product_by_barcode(clean_barcode)
        except TimeoutError:
            raise HTTPException(
                status_code=status.HTTP_504_GATEWAY_TIMEOUT,
                detail="Open Food Facts service timed out while retrieving product details."
            )
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=f"Unable to query Open Food Facts API: {str(e)}"
            )

        if not off_data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"No packaged food product found for barcode: {clean_barcode}"
            )

        # 3. Normalize & ingest into database
        # Check again in case a concurrent request inserted it while waiting for OFF
        existing = (
            db.query(Product)
            .options(selectinload(Product.nutrition_facts), selectinload(Product.ingredients))
            .filter(Product.barcode == clean_barcode)
            .first()
        )
        if existing:
            return cls._map_to_product_out(existing)

        product_record = cls._ingest_off_product(db, clean_barcode, off_data)
        return cls._map_to_product_out(product_record)

    @classmethod
    def _ingest_off_product(cls, db: Session, barcode: str, off_data: Dict[str, Any]) -> Product:
        existing = (
            db.query(Product)
            .options(selectinload(Product.nutrition_facts), selectinload(Product.ingredients))
            .filter(Product.barcode == barcode)
            .first()
        )
        if existing:
            return existing
        # Product Metadata
        name = off_data.get("product_name") or off_data.get("product_name_en") or f"Product {barcode}"
        brand = off_data.get("brands")
        category = off_data.get("categories", "").split(",")[0].strip() if off_data.get("categories") else None
        image_url = off_data.get("image_front_url") or off_data.get("image_url")
        
        # Serving size extraction
        serving_size_raw = off_data.get("serving_size")
        serving_val, serving_unit = cls._parse_serving_size(serving_size_raw)

        # Completeness score heuristic
        nutriments = off_data.get("nutriments", {})
        mandatory_fields = ["energy-kcal_100g", "proteins_100g", "carbohydrates_100g", "sugars_100g", "fat_100g", "saturated-fat_100g", "sodium_100g"]
        present_count = sum(1 for field in mandatory_fields if field in nutriments and nutriments[field] is not None)
        completeness_pct = round((present_count / len(mandatory_fields)) * 100, 2)

        new_product = Product(
            barcode=barcode,
            name=name[:500],
            brand=brand[:255] if brand else None,
            category=category[:100] if category else None,
            image_url=image_url,
            serving_size=serving_val,
            serving_unit=serving_unit,
            data_source="open_food_facts",
            is_verified=False,
            off_id=str(off_data.get("id") or barcode),
            off_url=f"https://world.openfoodfacts.org/product/{barcode}",
            data_completeness_score=completeness_pct,
            raw_payload=off_data,
        )
        db.add(new_product)
        db.flush()

        # Ingest Nutrition Facts (Per 100g basis)
        calories = cls._safe_float(nutriments.get("energy-kcal_100g") or nutriments.get("energy-kcal"))
        energy_kj = cls._safe_float(nutriments.get("energy-kj_100g") or nutriments.get("energy_100g"))
        protein = cls._safe_float(nutriments.get("proteins_100g"))
        carbs = cls._safe_float(nutriments.get("carbohydrates_100g"))
        sugars = cls._safe_float(nutriments.get("sugars_100g"))
        added_sugars = cls._safe_float(nutriments.get("added-sugars_100g"))
        fiber = cls._safe_float(nutriments.get("fiber_100g"))
        fat = cls._safe_float(nutriments.get("fat_100g"))
        sat_fat = cls._safe_float(nutriments.get("saturated-fat_100g"))
        trans_fat = cls._safe_float(nutriments.get("trans-fat_100g"))
        
        # Sodium & Salt normalization
        salt_val = cls._safe_float(nutriments.get("salt_100g"))
        sodium_val = cls._safe_float(nutriments.get("sodium_100g"))
        if sodium_val is not None:
            # sodium_100g in OFF is usually in grams, normalize to mg
            sodium_mg = sodium_val * 1000.0
        elif salt_val is not None:
            # Salt is ~40% sodium (molecular weight conversion: salt / 2.5)
            sodium_mg = (salt_val / 2.5) * 1000.0
        else:
            sodium_mg = None

        nf = NutritionFact(
            product_id=new_product.id,
            per_100g=True,
            per_serving=False,
            calories=calories,
            energy_kj=energy_kj,
            protein=protein,
            carbohydrates=carbs,
            sugar=sugars,
            added_sugar=added_sugars,
            dietary_fiber=fiber,
            total_fat=fat,
            saturated_fat=sat_fat,
            trans_fat=trans_fat,
            sodium=sodium_mg,
            salt=salt_val,
            potassium=cls._safe_float(nutriments.get("potassium_100g")),
            calcium=cls._safe_float(nutriments.get("calcium_100g")),
            iron=cls._safe_float(nutriments.get("iron_100g")),
            data_source="open_food_facts",
        )
        db.add(nf)

        # Ingest Ingredients & Additives
        raw_ingredients = off_data.get("ingredients_text") or off_data.get("ingredients_text_en")
        ingredients_list = off_data.get("ingredients", [])
        
        for idx, item in enumerate(ingredients_list):
            clean_name = item.get("text") or item.get("id", "").replace("en:", "")
            e_num = item.get("id") if (item.get("id", "").startswith("en:e") or item.get("id", "").startswith("e")) else None
            is_add = bool(e_num) or item.get("id", "").startswith("en:additive")
            pct = cls._safe_float(item.get("percent_estimate") or item.get("percent"))

            ing_record = ProductIngredient(
                product_id=new_product.id,
                raw_text=raw_ingredients if idx == 0 else None,
                name=clean_name[:255] if clean_name else f"Ingredient {idx+1}",
                clean_name=clean_name[:255] if clean_name else None,
                percent=pct,
                is_additive=is_add,
                e_number=e_num.replace("en:", "").upper() if e_num else None,
                sort_order=idx,
            )
            db.add(ing_record)

        try:
            db.commit()
            db.refresh(new_product)
            return new_product
        except IntegrityError:
            db.rollback()
            existing = (
                db.query(Product)
                .options(selectinload(Product.nutrition_facts), selectinload(Product.ingredients))
                .filter(Product.barcode == barcode)
                .first()
            )
            if existing:
                return existing
            raise

    @classmethod
    def _map_to_product_out(cls, product: Product) -> ProductOut:
        nf_outs = []
        for nf in product.nutrition_facts:
            nf_outs.append(NutritionFactOut(
                id=nf.id,
                per_100g=nf.per_100g,
                per_serving=nf.per_serving,
                calories=float(nf.calories) if nf.calories is not None else None,
                energy_kj=float(nf.energy_kj) if nf.energy_kj is not None else None,
                protein=float(nf.protein) if nf.protein is not None else None,
                carbohydrates=float(nf.carbohydrates) if nf.carbohydrates is not None else None,
                sugar=float(nf.sugar) if nf.sugar is not None else None,
                added_sugar=float(nf.added_sugar) if nf.added_sugar is not None else None,
                dietary_fiber=float(nf.dietary_fiber) if nf.dietary_fiber is not None else None,
                total_fat=float(nf.total_fat) if nf.total_fat is not None else None,
                saturated_fat=float(nf.saturated_fat) if nf.saturated_fat is not None else None,
                trans_fat=float(nf.trans_fat) if nf.trans_fat is not None else None,
                sodium=float(nf.sodium) if nf.sodium is not None else None,
                salt=float(nf.salt) if nf.salt is not None else None,
                calcium=float(nf.calcium) if nf.calcium is not None else None,
                iron=float(nf.iron) if nf.iron is not None else None,
                data_source=nf.data_source,
            ))

        ing_outs = []
        raw_text = None
        for ing in product.ingredients:
            if ing.raw_text:
                raw_text = ing.raw_text
            ing_outs.append(IngredientOut(
                id=ing.id,
                name=ing.name,
                clean_name=ing.clean_name,
                percent=float(ing.percent) if ing.percent is not None else None,
                is_additive=ing.is_additive,
                e_number=ing.e_number,
                is_allergen=ing.is_allergen,
                allergen_category=ing.allergen_category,
                sort_order=ing.sort_order,
            ))

        # Extract parsed allergens and additives from raw_payload if available
        allergens = []
        additives = []
        if product.raw_payload:
            allergens_raw = product.raw_payload.get("allergens_tags", [])
            allergens = [a.replace("en:", "").replace("-", " ").title() for a in allergens_raw]
            additives_raw = product.raw_payload.get("additives_tags", [])
            for add in additives_raw:
                add_clean = add.replace("en:", "").upper()
                additives.append({"id": add_clean, "code": add_clean})

        return ProductOut(
            id=product.id,
            barcode=product.barcode,
            name=product.name,
            brand=product.brand,
            category=product.category,
            sub_category=product.sub_category,
            image_url=product.image_url,
            serving_size=float(product.serving_size) if product.serving_size is not None else None,
            serving_unit=product.serving_unit,
            data_source=product.data_source,
            is_verified=product.is_verified,
            off_id=product.off_id,
            off_url=product.off_url,
            data_completeness_score=float(product.data_completeness_score) if product.data_completeness_score is not None else None,
            raw_ingredient_text=raw_text,
            nutrition_facts=nf_outs,
            ingredients=ing_outs,
            allergens=allergens,
            additives=additives,
        )

    @staticmethod
    def _safe_float(val: Any) -> Optional[float]:
        if val is None:
            return None
        try:
            result = float(val)
            return result if math.isfinite(result) and result >= 0 else None
        except (ValueError, TypeError):
            return None

    @staticmethod
    def _parse_serving_size(raw_str: Optional[str]) -> tuple[Optional[float], Optional[str]]:
        if not raw_str:
            return None, None
        match = re.search(r"([\d\.]+)\s*([a-zA-Z]+)", raw_str)
        if match:
            try:
                return float(match.group(1)), match.group(2).lower()
            except ValueError:
                return None, None
        return None, None
