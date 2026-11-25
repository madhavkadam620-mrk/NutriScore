import React from 'react';
import { DemoDataBadge } from '../../components/ui/DemoDataBadge';

export const AdminAnalyticsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="font-heading text-2xl font-bold text-white">System Analytics</h1>
          <DemoDataBadge />
        </div>
        <p className="mt-1 text-sm text-slate-400">
          API request rates, error distributions, database read throughput, and cache hit metrics.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase">Cache Hit Ratio</div>
          <div className="mt-3 text-3xl font-bold text-emerald-400">91.4%</div>
          <p className="mt-1 text-2xs text-slate-400">Redis L2 cache for barcode lookups</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase">Daily API Queries</div>
          <div className="mt-3 text-3xl font-bold text-white">8,420</div>
          <p className="mt-1 text-2xs text-slate-400">Scan & inference requests</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase">Error Rate (5xx)</div>
          <div className="mt-3 text-3xl font-bold text-emerald-400">0.02%</div>
          <p className="mt-1 text-2xs text-slate-400">Well below 0.1% target</p>
        </div>
      </div>
    </div>
  );
};
