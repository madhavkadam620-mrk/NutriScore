import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { DemoDataBadge } from '../components/ui/DemoDataBadge';

export const InsightsPage: React.FC = () => {
  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="font-heading text-2xl font-bold text-slate-900">Personal Health & Dietary Insights</h1>
          <DemoDataBadge />
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Aggregated nutritional telemetry, macronutrient distribution, and ultra-processing exposure.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Dietary Exposure Index</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <ProgressBar label="Added Sugar Exposure (Target < 25g/day)" value={45} color="warning" showValue />
            </div>
            <div>
              <ProgressBar label="Saturated Fat Threshold (Target < 20g/day)" value={30} color="brand" showValue />
            </div>
            <div>
              <ProgressBar label="Sodium Limit (Target < 2000mg/day)" value={65} color="danger" showValue />
            </div>
            <div>
              <ProgressBar label="Dietary Fiber Goal (Target > 30g/day)" value={80} color="success" showValue />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">NOVA Ultra-Processing Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-600">NOVA 1 (Unprocessed / Minimally Processed)</span>
              <span className="font-bold text-emerald-600">55%</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-600">NOVA 2 (Processed Culinary Ingredients)</span>
              <span className="font-bold text-blue-600">15%</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-600">NOVA 3 (Processed Foods)</span>
              <span className="font-bold text-amber-600">18%</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-600">NOVA 4 (Ultra-Processed Foods)</span>
              <span className="font-bold text-red-600">12%</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
