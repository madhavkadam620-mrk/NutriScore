import React from 'react';
import { Link } from 'react-router-dom';
import { Scan, ShieldCheck, Sparkles, Brain, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';

export const LandingPage: React.FC = () => {
  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/60 via-white to-transparent pt-16 pb-20 sm:pt-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="nutriA" size="md" className="mb-6 font-semibold">
            Revised Nutri-Score 2023 & Explainable AI Framework
          </Badge>

          <h1 className="mx-auto max-w-4xl font-heading text-4xl font-black tracking-tight text-slate-900 sm:text-6xl sm:leading-tight">
            Transparent Nutrition. <br />
            <span className="text-brand-700">Intelligent Food Decisions.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
            An explainable machine learning platform for packaged food ingredient analysis,
            nutritional risk classification, label consistency screening and healthier product
            recommendations.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link to="/scanner">
              <Button size="lg" leftIcon={<Scan className="h-5 w-5" />}>
                Launch Smart Scanner
              </Button>
            </Link>
            <Link to="/about">
              <Button variant="outline" size="lg">
                View Academic Methodology
              </Button>
            </Link>
          </div>

          {/* Metric Highlights */}
          <div className="mx-auto mt-16 grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
            <div className="rounded-xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <div className="text-3xl font-extrabold text-brand-700">100%</div>
              <div className="mt-1 text-xs font-medium text-slate-500">Official Deterministic Score</div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <div className="text-3xl font-extrabold text-brand-700">SHAP</div>
              <div className="mt-1 text-xs font-medium text-slate-500">Explainable Feature Attribution</div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <div className="text-3xl font-extrabold text-brand-700">A* & UCS</div>
              <div className="mt-1 text-xs font-medium text-slate-500">Optimized Food Substitution</div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <div className="text-3xl font-extrabold text-brand-700">FSSAI / Codex</div>
              <div className="mt-1 text-xs font-medium text-slate-500">Regulatory Risk Rules</div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Pillars */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="font-heading text-3xl font-bold text-slate-900">
            Engineered for Academic Rigor & Practical Health
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Combining deterministic European standards with state-of-the-art machine learning.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card hoverable>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <CardTitle>Nutri-Score 2023</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-600">
                Implements official 2023 updated grids for general foods, beverages, fats, and cheeses with exact threshold validation.
              </p>
            </CardContent>
          </Card>

          <Card hoverable>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-800">
                <Brain className="h-5 w-5" />
              </div>
              <CardTitle>Explainable ML</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-600">
                Trained LightGBM/XGBoost classification paired with TreeSHAP waterfall and summary plots for transparent decision rationale.
              </p>
            </CardContent>
          </Card>

          <Card hoverable>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
                <Sparkles className="h-5 w-5" />
              </div>
              <CardTitle>Intelligent Substitutes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-600">
                Category-constrained multi-objective search algorithm identifying nutritionally superior alternatives with lower sodium and sugar.
              </p>
            </CardContent>
          </Card>

          <Card hoverable>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-purple-800">
                <Scan className="h-5 w-5" />
              </div>
              <CardTitle>Multimodal Scanning</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-600">
                Instant barcode lookup via Open Food Facts API, barcode camera stream, and OCR ingredient text parsing.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-brand-800 px-6 py-12 text-center text-white sm:px-12">
          <h2 className="font-heading text-2xl font-bold sm:text-3xl">
            Experience the Future of Nutritional Intelligence
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-brand-100">
            Try our interactive demo dashboard with pre-loaded product datasets and real-time classification.
          </p>
          <div className="mt-6 flex justify-center">
            <Link to="/dashboard">
              <Button variant="secondary" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Enter Application Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
