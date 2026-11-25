import React from 'react';
import { RotateCcw, CheckCircle } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DemoDataBadge } from '../../components/ui/DemoDataBadge';

export const AdminMLMonitorPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-heading text-2xl font-bold text-white">ML & Model Monitoring</h1>
            <DemoDataBadge />
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Model registry status, drift metrics, inference latency, and rollback controls.
          </p>
        </div>
        <Button variant="outline" size="sm" leftIcon={<RotateCcw className="h-4 w-4" />}>
          Model Rollback Control
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white">Active Classification Model</h3>
            <Badge variant="success" size="sm">Active (v2.1.0)</Badge>
          </div>
          <div className="text-xs text-slate-400 space-y-2">
            <div className="flex justify-between">
              <span>Algorithm:</span>
              <span className="font-mono text-slate-200">LightGBM Classifier</span>
            </div>
            <div className="flex justify-between">
              <span>Validation Macro-F1:</span>
              <span className="font-bold text-emerald-400">0.924</span>
            </div>
            <div className="flex justify-between">
              <span>Drift Status (KS-Test):</span>
              <span className="text-emerald-400 flex items-center gap-1">
                <CheckCircle className="h-3 w-3" /> No Significant Drift (p = 0.48)
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white">Energy Residual Regressor</h3>
            <Badge variant="info" size="sm">Active (v1.4.0)</Badge>
          </div>
          <div className="text-xs text-slate-400 space-y-2">
            <div className="flex justify-between">
              <span>Target:</span>
              <span className="font-mono text-slate-200">energy-kcal_100g</span>
            </div>
            <div className="flex justify-between">
              <span>Validation RMSE:</span>
              <span className="font-bold text-slate-200">14.2 kcal/100g</span>
            </div>
            <div className="flex justify-between">
              <span>Anomaly Trigger Threshold:</span>
              <span className="text-amber-400">|residual| &gt; 2.5 * std_dev</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
