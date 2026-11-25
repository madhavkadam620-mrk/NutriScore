import { describe, it, expect, vi, beforeEach } from 'vitest';
import { productService } from '../../services/product.service';
import { api } from '../../services/api.service';

vi.mock('../../services/api.service', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe('ProductService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches product by barcode successfully and preserves null values', async () => {
    const mockProduct = {
      id: 'prod-uuid-1234',
      barcode: '3017620422003',
      name: 'Nutella',
      brand: 'Ferrero',
      category: 'Spreads',
      image_url: 'https://images.openfoodfacts.org/images/1.jpg',
      serving_size: 15,
      serving_unit: 'g',
      data_source: 'open_food_facts',
      is_verified: false,
      data_completeness_score: 85.5,
      allergens: ['Nuts', 'Milk'],
      additives: [{ id: 'E322', code: 'E322' }],
      nutrition_facts: [
        {
          per_100g: true,
          per_serving: false,
          calories: 539,
          energy_kj: 2252,
          protein: 6.3,
          carbohydrates: 57.5,
          sugar: 56.3,
          total_fat: 30.9,
          saturated_fat: 10.6,
          dietary_fiber: null, // explicit null undeclared
          sodium: 42.8,
          salt: 0.107,
          data_source: 'open_food_facts',
        },
      ],
      ingredients: [
        { name: 'Sugar', percent: 55.0, is_additive: false, is_allergen: false, sort_order: 0 },
      ],
    };

    (api.get as any).mockResolvedValueOnce({ data: mockProduct });

    const result = await productService.getProductByBarcode('3017620422003');

    expect(api.get).toHaveBeenCalledWith('/products/3017620422003');
    expect(result.name).toBe('Nutella');
    expect(result.nutrition_facts[0].dietary_fiber).toBeNull();
    expect(result.nutrition_facts[0].calories).toBe(539);
    expect(result.nutrition_facts[0].sodium).toBe(42.8);
  });

  it('posts QR code content to parse-qr endpoint and receives parsed GTIN', async () => {
    const mockQRResponse = {
      raw_content: 'https://world.openfoodfacts.org/product/3017620422003/nutella',
      extracted_barcode: '3017620422003',
      is_supported_food_identifier: true,
      source_type: 'openfoodfacts_url',
    };

    (api.post as any).mockResolvedValueOnce({ data: mockQRResponse });

    const result = await productService.parseQRCode(
      'https://world.openfoodfacts.org/product/3017620422003/nutella'
    );

    expect(api.post).toHaveBeenCalledWith('/products/parse-qr', {
      content: 'https://world.openfoodfacts.org/product/3017620422003/nutella',
    });
    expect(result.extracted_barcode).toBe('3017620422003');
    expect(result.source_type).toBe('openfoodfacts_url');
  });
});
