import React from 'react';
import { DemoDataBadge } from '../../components/ui/DemoDataBadge';
import { Users, Package, Activity, AlertTriangle } from 'lucide-react';

export const AdminOverviewPage: React.FC = () => {
  return (
    <div className="space-y-8">
      <div>
        <DemoDataBadge />
        <h1 className="font-heading text-2xl font-bold text-white">Admin Operations & System Health</h1>
        <p className="mt-1 text-sm text-slate-400">
          Telemetry, active users, product database counts, and model pipeline performance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Registered Users</span>
            <Users className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-3 text-2xl font-bold text-white">1,482</div>
          <div className="mt-1 text-2xs text-emerald-400">+12% this month</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Indexed Products</span>
            <Package className="h-4 w-4 text-blue-500" />
          </div>
          <div className="mt-3 text-2xl font-bold text-white">48,920</div>
          <div className="mt-1 text-2xs text-slate-400">Open Food Facts sync active</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Classifier Latency</span>
            <Activity className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-3 text-2xl font-bold text-white">38 ms</div>
          <div className="mt-1 text-2xs text-emerald-400">p95 latency within SLA</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Label Discrepancies</span>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </div>
          <div className="mt-3 text-2xl font-bold text-red-400">14 Flagged</div>
          <div className="mt-1 text-2xs text-slate-400">Atwater residual &gt; 25%</div>
        </div>
      </div>
    </div>
  );
};
