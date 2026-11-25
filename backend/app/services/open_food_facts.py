import re
import urllib.parse
from typing import Optional, Dict, Any
import httpx
import logging

logger = logging.getLogger(__name__)

USER_AGENT = "NutriScanAI - AcademicFoodIntelligence - Version/1.0 (contact: research@nutriscan.ai)"

class OpenFoodFactsClient:
    """
    Dedicated client for communicating with Open Food Facts API v2.
    Base URL: https://world.openfoodfacts.org/api/v2/product/{barcode}.json
    """
    BASE_URL = "https://world.openfoodfacts.org/api/v2/product"
    TIMEOUT_SECONDS = 8.0

    @classmethod
    async def fetch_product_by_barcode(cls, barcode: str) -> Optional[Dict[str, Any]]:
        clean_barcode = re.sub(r"\D", "", barcode.strip())
        if not clean_barcode:
            return None

        url = f"{cls.BASE_URL}/{clean_barcode}.json"
        headers = {
            "User-Agent": USER_AGENT,
            "Accept": "application/json",
        }

        try:
            async with httpx.AsyncClient(timeout=cls.TIMEOUT_SECONDS) as client:
                response = await client.get(url, headers=headers)
                if response.status_code == 404:
                    return None
                response.raise_for_status()
                try:
                    data = response.json()
                except Exception:
                    logger.error(f"Open Food Facts returned malformed non-JSON payload for {clean_barcode}")
                    return None
                
                # Open Food Facts indicates status: 1 when product is found
                if data.get("status") == 1 and "product" in data:
                    return data["product"]
                return None
        except httpx.TimeoutException:
            logger.warning(f"Open Food Facts request timed out for barcode: {clean_barcode}")
            raise TimeoutError("External product database query timed out.")
        except httpx.HTTPStatusError as e:
            logger.error(f"Open Food Facts HTTP error {e.response.status_code} for barcode {clean_barcode}")
            raise RuntimeError(f"Open Food Facts API error: {e.response.status_code}")
        except Exception as e:
            logger.error(f"Unexpected error querying Open Food Facts: {str(e)}")
            raise e

    @staticmethod
    def parse_qr_content(raw_content: str) -> Dict[str, Any]:
        """
        Safely extracts product identifiers from QR code contents without blindly trusting arbitrary URLs.
        Supports:
        - Plain EAN/UPC digit strings: e.g. "3017620422003"
        - Open Food Facts URLs: e.g. "https://world.openfoodfacts.org/product/3017620422003"
        - GS1 Digital Links: e.g. "https://id.gs1.org/01/03017620422003/..."
        """
        trimmed = raw_content.strip()

        # 1. Plain numeric barcode
        if re.fullmatch(r"\d{8,14}", trimmed):
            return {
                "raw_content": raw_content,
                "extracted_barcode": trimmed,
                "is_supported_food_identifier": True,
                "source_type": "gtin_barcode",
            }

        # 2. Open Food Facts URL
        off_match = re.search(r"openfoodfacts\.org/product/(\d{8,14})", trimmed, re.IGNORECASE)
        if off_match:
            return {
                "raw_content": raw_content,
                "extracted_barcode": off_match.group(1),
                "is_supported_food_identifier": True,
                "source_type": "openfoodfacts_url",
            }

        # 3. GS1 Digital Link: contains /01/<14-digit GTIN>/
        gs1_match = re.search(r"/01/(\d{13,14})", trimmed)
        if gs1_match:
            # Normalize to 13 digits if 14 digits with leading 0
            code = gs1_match.group(1)
            if len(code) == 14 and code.startswith("0"):
                code = code[1:]
            return {
                "raw_content": raw_content,
                "extracted_barcode": code,
                "is_supported_food_identifier": True,
                "source_type": "gs1_digital_link",
            }

        # 4. Untrusted URL or arbitrary text
        return {
            "raw_content": raw_content,
            "extracted_barcode": None,
            "is_supported_food_identifier": False,
            "source_type": "unsupported",
        }
