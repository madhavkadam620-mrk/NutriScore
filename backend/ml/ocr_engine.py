"""
Computer Vision & OCR Food Label Extraction Engine.
Extracts text, ingredients, and nutrition facts from packaging label photos using OpenCV & Tesseract.
"""

import re
import numpy as np
from typing import Dict, Any, Optional

try:
    import cv2
except ImportError:
    cv2 = None

try:
    import pytesseract
except ImportError:
    pytesseract = None

def preprocess_label_image(image_bytes: bytes) -> Optional[np.ndarray]:
    """
    Applies image preprocessing: grayscale conversion, contrast enhancement (CLAHE),
    and adaptive thresholding to optimize OCR text extraction.
    """
    if cv2 is None:
        return None

    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None:
        return None

    # Grayscale
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # Adaptive histogram equalization for contrast
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    contrast = clahe.apply(gray)

    # Mild gaussian blur to remove sensor noise
    blurred = cv2.GaussianBlur(contrast, (3, 3), 0)

    # Otsu thresholding
    _, thresh = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    return thresh

def parse_ocr_nutrition_table(text: str) -> Dict[str, Optional[float]]:
    """
    Regular expression pattern extractor for common nutrient tables (per 100g).
    """
    nutrients = {
        "calories": None,
        "energy_kj": None,
        "protein": None,
        "carbohydrates": None,
        "sugar": None,
        "total_fat": None,
        "saturated_fat": None,
        "dietary_fiber": None,
        "sodium": None
    }

    patterns = {
        "calories": r"(?:energy|calories|kcal)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*kcal\b",
        "energy_kj": r"(?:energy|kj)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(?:kj)",
        "protein": r"(?:protein|proteins)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*g",
        "carbohydrates": r"(?:carbohydrate|carbohydrates|carbs)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*g",
        "sugar": r"(?:sugars?|added\s*sugars?)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*g",
        "total_fat": r"(?:total\s*fat|fat)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*g",
        "saturated_fat": r"(?:saturated\s*fat|sat\s*fat)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*g",
        "dietary_fiber": r"(?:fiber|dietary\s*fiber|fibre)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*g",
        "sodium": r"(?:sodium)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(?:mg|g)"
    }

    lower_text = text.lower()
    for key, pat in patterns.items():
        m = re.search(pat, lower_text)
        if m:
            try:
                val = float(m.group(1))
                # If sodium was captured in grams, convert to mg
                if key == "sodium" and "mg" not in m.group(0) :
                    val *= 1000.0
                nutrients[key] = val
            except:
                pass

    return nutrients

def extract_label_information(image_bytes: bytes) -> Dict[str, Any]:
    """
    Executes OCR pipeline on input label image.
    """
    if cv2 is None or pytesseract is None:
        raise RuntimeError("OCR dependencies are missing. Install requirements-ml.txt and Tesseract.")
    preprocessed = preprocess_label_image(image_bytes)
    if preprocessed is None:
        raise ValueError("Invalid or unsupported image.")
    raw_text = ""

    if pytesseract is not None and preprocessed is not None:
        try:
            raw_text = pytesseract.image_to_string(preprocessed, config="--psm 6", timeout=30)
        except Exception as e:
            raise RuntimeError("Tesseract OCR failed. Check installation and PATH.") from e

    extracted_nutrition = parse_ocr_nutrition_table(raw_text)

    # Heuristic for ingredient block
    ingredients_text = ""
    ing_match = re.search(r"ingredients?\s*[:\-]?\s*([^\.\n]+(?:\.[^\.\n]+)?)", raw_text, re.IGNORECASE)
    if ing_match:
        ingredients_text = ing_match.group(1).strip()

    return {
        "raw_extracted_text": raw_text.strip(),
        "parsed_nutrition": extracted_nutrition,
        "extracted_ingredients": ingredients_text or "Ingredients block not clearly recognized.",
        "ocr_confidence_warning": "OCR extraction is subject to ambient lighting and camera resolution. Review and correct extracted figures before submission."
    }
