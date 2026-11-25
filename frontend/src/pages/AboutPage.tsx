import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

export const AboutPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div>
        <Badge variant="brand" className="mb-3">
          Research & Academic Specifications
        </Badge>
        <h1 className="font-heading text-3xl font-extrabold text-slate-900 sm:text-4xl">
          NutriScan AI Architecture & Methodology
        </h1>
        <p className="mt-3 text-base text-slate-600">
          An explainable machine learning framework for packaged food ingredient analysis,
          nutritional risk classification and intelligent product recommendation.
        </p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>1. Nutri-Score 2023 Algorithmic Revision</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-600">
            <p>
              The platform incorporates the official revised Nutri-Score calculation published in 2023 by the Scientific Committee of the Nutri-Score. This version refines negative point allocation for sugars, salt, and saturated fats, while adjusting positive components (protein, fiber, and fruits/vegetables/legumes).
            </p>
            <p>
              Importantly, NutriScan AI strictly maintains a dual-system separation: the deterministic European standard score is computed independently from the supervised machine learning models.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>2. Supervised Classification & Explainability (SHAP)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-600">
            <p>
              Machine learning models (LightGBM, XGBoost, and Random Forest) are trained on curated subsets of the Open Food Facts dataset. TreeSHAP provides global and local feature importance explanations, offering transparent insights into why a product received a specific risk classification.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>3. Energy-Density Consistency Screening</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-600">
            <p>
              A dedicated regression model predicts expected energy density (kcal/100g) based on declared macronutrients (Atwater general factor baseline). Large positive or negative residuals trigger an anomaly flag for potential OCR misreadings, database errors, or manufacturer label inconsistencies.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>4. Search-Based Healthier Substitution (A* & UCS)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-600">
            <p>
              Healthier alternatives within the same food category are evaluated using multi-attribute utility search algorithms. The optimization balances Nutri-Score point improvements against ingredient dissimilarity penalties to ensure recommended alternatives remain practical and appealing.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
