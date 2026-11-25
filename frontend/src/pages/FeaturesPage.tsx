import React from 'react';
import { Link } from 'react-router-dom';
import {
  Scan,
  ShieldCheck,
  Brain,
  Sparkles,
  FlaskConical,
  Scale,
  Bot,
  Activity,
  ArrowRight,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

export const FeaturesPage: React.FC = () => {
  const featureList = [
    {
      icon: ShieldCheck,
      title: 'Official Nutri-Score 2023 Revision',
      description:
        'Deterministic European standard front-of-pack scoring algorithm with 2023 revisions across beverages, general foods, cheeses, and fats.',
      tag: 'Deterministic Algorithm',
    },
    {
      icon: Brain,
      title: 'Supervised ML Risk Classification',
      description:
        'LightGBM, XGBoost, and Random Forest models predicting 5-class A–E nutritional risk categories with high macro-averaged F1 accuracy.',
      tag: 'Machine Learning',
    },
    {
      icon: Activity,
      title: 'TreeSHAP Feature Attribution',
      description:
        'Explainable AI breakdowns uncovering exact Shapley value contributions of sugars, sodium, saturated fat, and fiber toward product risk scores.',
      tag: 'Explainable AI',
    },
    {
      icon: Sparkles,
      title: 'A* & UCS Healthier Substitution',
      description:
        'Graph-search-based recommendation engine balancing nutritional point improvement with ingredient profile similarity within categories.',
      tag: 'Search Optimization',
    },
    {
      icon: FlaskConical,
      title: 'NLP Ingredient & Additive Parser',
      description:
        'Natural language extraction mapping E-number food additives against EFSA and FSSAI regulatory safety assessments and acceptable daily intakes.',
      tag: 'NLP Intelligence',
    },
    {
      icon: Scale,
      title: 'Side-by-Side Product Comparison',
      description:
        'Direct nutritional profiling comparing energy density, macronutrient breakdowns, and ultra-processing NOVA flags across products.',
      tag: 'Comparative Analytics',
    },
    {
      icon: Bot,
      title: 'Conversational Dietary Copilot',
      description:
        'RAG-enabled nutritional assistant grounded in food composition tables, dietary regulations, and personalized allergen profiles.',
      tag: 'AI Assistant',
    },
    {
      icon: Scan,
      title: 'Multimodal Scanner Integration',
      description:
        'Seamless barcode scanning via Open Food Facts API, live camera stream decoding, and image-based label OCR parsing.',
      tag: 'Computer Vision',
    },
  ];

  return (
    <div className="space-y-16 pb-20 pt-8">
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <Badge variant="brand" className="mb-4">
          Capabilities & Technical Pillars
        </Badge>
        <h1 className="font-heading text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Engineered for Nutritional Precision
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600">
          Discover the complete feature suite powering NutriScan AI — uniting regulatory food science,
          explainable machine learning, and personalized dietary guidance.
        </p>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featureList.map((f) => {
            const Icon = f.icon;
            return (
              <Card key={f.title} hoverable className="flex flex-col justify-between">
                <CardHeader>
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-2xs font-semibold uppercase tracking-wider text-brand-600">
                    {f.tag}
                  </span>
                  <CardTitle className="mt-1 text-base">{f.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-slate-600 leading-relaxed">{f.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Action Banner */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-slate-900 p-8 text-center text-white sm:p-12">
          <h2 className="font-heading text-2xl font-bold sm:text-3xl">
            Test the Intelligent Nutrition Suite
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-slate-400">
            Jump into our interactive dashboard to explore scan results, ingredient breakdowns, and ML attribution.
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <Link to="/scanner">
              <Button variant="primary" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Launch Scanner
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
