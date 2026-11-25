import { api } from './api.service';

export interface MLPredictionInput {
  barcode?: string;
  energy_kcal?: number | null;
  proteins?: number | null;
  carbohydrates?: number | null;
  fat?: number | null;
  sugars?: number | null;
  saturated_fat?: number | null;
  fiber?: number | null;
  sodium?: number | null;
}

export interface SHAPFeatureContribution {
  feature: string;
  contribution: number;
  direction: 'increases_risk' | 'decreases_risk';
}

export interface MLPredictionOutput {
  predicted_nova_group: number;
  predicted_nova_label: string;
  confidence_score: number;
  confidence_label: string;
  class_probabilities: Record<string, number>;
  model_version: string;
  explanation_method: string;
  explanation_status: string;
  shap_contributions: SHAPFeatureContribution[];
  missing_features: string[];
  prediction_status: string;
  model_limitations: string;
}

export interface NutrientRiskItem {
  value: number | null;
  unit: string;
  level: string;
  color: string;
  interpretation: string;
}

export interface RiskScreeningOutput {
  nutrient_screenings: Record<string, NutrientRiskItem>;
  high_risk_factors_count: number;
  overall_summary: string;
  badge_variant: string;
  scientific_disclaimer: string;
}

export interface IngredientIntelligenceOutput {
  tokenized_ingredients: string[];
  total_ingredients_count: number;
  identified_upf_markers: Array<{ marker: string; category: string }>;
  identified_added_sugars: string[];
  detected_allergens: string[];
  additives_catalog: any[];
  processing_risk: string;
}

export interface AlternativeProductItem {
  barcode: string;
  name: string;
  brand: string;
  categories: string | null;
  nova_group: number;
  nutriments: Record<string, any>;
  recommendation_reasons: string[];
  improvement_score: number;
}

export interface AlternativesResponse {
  target_barcode: string;
  data_source_note: string;
  alternatives: AlternativeProductItem[];
}

export interface ModelComparisonResponse {
  primary_model: string;
  primary_model_metrics: {
    accuracy: number;
    macro_f1: number;
    balanced_accuracy: number;
    nova_2_recall: number;
    nova_2_precision: number;
  };
  comparison_model: string;
  comparison_model_metrics: {
    accuracy: number;
    macro_f1: number;
    balanced_accuracy: number;
    nova_2_recall: number;
    nova_2_precision: number;
  };
  tradeoff_analysis: string;
}

export const mlService = {
  async predictNovaGroup(input: MLPredictionInput): Promise<MLPredictionOutput> {
    const res = await api.post<MLPredictionOutput>('/ml/predict', input, { timeout: 120000 });
    return res.data;
  },

  async getModelComparison(): Promise<ModelComparisonResponse> {
    const res = await api.get<ModelComparisonResponse>('/ml/model-comparison');
    return res.data;
  },

  async getRiskScreening(nutritionFacts: Record<string, any>): Promise<RiskScreeningOutput> {
    const res = await api.post<RiskScreeningOutput>('/ml/risk-screening', nutritionFacts);
    return res.data;
  },

  async getIngredientIntelligence(payload: {
    ingredients_text: string;
    allergens?: string[];
    additives?: any[];
  }): Promise<IngredientIntelligenceOutput> {
    const res = await api.post<IngredientIntelligenceOutput>('/ml/ingredient-intelligence', payload);
    return res.data;
  },

  async getAlternatives(
    barcode: string,
    category?: string,
    nova: number = 3,
    sugars?: number | null,
    sodium?: number | null,
    saturated_fat?: number | null,
  ): Promise<AlternativesResponse> {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    params.append('nova', nova.toString());
    if (sugars !== null && sugars !== undefined) params.append('sugars', sugars.toString());
    if (sodium !== null && sodium !== undefined) params.append('sodium', sodium.toString());
    if (saturated_fat !== null && saturated_fat !== undefined) params.append('saturated_fat', saturated_fat.toString());
    const res = await api.get<AlternativesResponse>(`/ml/alternatives/${encodeURIComponent(barcode)}?${params.toString()}`);
    return res.data;
  },

  async queryAssistant(query: string, productContext: Record<string, any>): Promise<string> {
    const res = await api.post<{ answer: string }>('/ml/assistant-query', {
      query,
      product_context: productContext,
    });
    return res.data.answer;
  },

  async scanLabelOCR(file: File): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/ml/ocr-scan', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
    });
    return res.data;
  },
};
