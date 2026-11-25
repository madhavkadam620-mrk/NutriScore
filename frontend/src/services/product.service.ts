import { api } from './api.service';

export interface NutritionFact {
  id?: string;
  per_100g: boolean;
  per_serving: boolean;
  calories: number | null; // kcal
  energy_kj: number | null;
  protein: number | null;
  carbohydrates: number | null;
  sugar: number | null;
  added_sugar?: number | null;
  dietary_fiber: number | null;
  total_fat: number | null;
  saturated_fat: number | null;
  trans_fat?: number | null;
  sodium: number | null; // stored in mg
  salt: number | null;   // stored in g
  cholesterol?: number | null;
  potassium?: number | null;
  calcium?: number | null;
  iron?: number | null;
  data_source: string;
}

export interface ProductIngredient {
  id?: string;
  name: string | null;
  clean_name: string | null;
  percent: number | null;
  is_additive: boolean;
  e_number?: string | null;
  is_allergen: boolean;
  allergen_category?: string | null;
  sort_order: number;
}

export interface AdditiveItem {
  id: string;
  code: string;
}

export interface Product {
  id: string;
  barcode: string | null;
  name: string;
  brand: string | null;
  category: string | null;
  sub_category?: string | null;
  image_url: string | null;
  serving_size: number | null;
  serving_unit: string | null;
  data_source: string;
  is_verified: boolean;
  off_id?: string | null;
  off_url?: string | null;
  data_completeness_score: number | null;
  raw_ingredient_text?: string | null;
  nutrition_facts: NutritionFact[];
  ingredients: ProductIngredient[];
  allergens: string[];
  additives: AdditiveItem[];
}

export interface QRParsingResponse {
  raw_content: string;
  extracted_barcode: string | null;
  is_supported_food_identifier: boolean;
  source_type: string;
}

export const productService = {
  /**
   * Fetches product details by barcode from the backend.
   * If not cached in backend DB, the backend retrieves and normalizes it from Open Food Facts.
   */
  async getProductByBarcode(barcode: string): Promise<Product> {
    const cleanBarcode = barcode.trim();
    const response = await api.get<Product>(`/products/${encodeURIComponent(cleanBarcode)}`);
    return response.data;
  },

  /**
   * Safe QR content parser endpoint that evaluates QR contents without navigating directly to URLs.
   */
  async parseQRCode(qrContent: string): Promise<QRParsingResponse> {
    const response = await api.post<QRParsingResponse>('/products/parse-qr', {
      content: qrContent,
    });
    return response.data;
  },
};
