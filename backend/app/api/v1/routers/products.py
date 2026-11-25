from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.product import ProductOut, QRParsingResponse
from app.services.product_service import ProductService
from app.services.open_food_facts import OpenFoodFactsClient

router = APIRouter()

@router.get("/{barcode}", response_model=ProductOut)
async def get_product_by_barcode(barcode: str, db: Session = Depends(get_db)):
    """
    Retrieves full verified food product composition by barcode.
    Queries local persistent database first, then Open Food Facts v2 API if not yet indexed.
    """
    return await ProductService.get_or_fetch_product(db, barcode)

@router.post("/parse-qr", response_model=QRParsingResponse)
def parse_qr_code(payload: dict):
    """
    Safely inspects raw QR code string contents and extracts valid GS1 or GTIN food barcodes.
    Does not automatically execute arbitrary URLs.
    """
    raw_content = payload.get("content", "")
    parsed = OpenFoodFactsClient.parse_qr_content(raw_content)
    return QRParsingResponse(**parsed)
