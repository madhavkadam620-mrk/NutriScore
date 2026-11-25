import React from 'react';
import { Link } from 'react-router-dom';
import { Scan, Sparkles, TrendingUp, ShieldCheck, ArrowRight, Clock } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { DemoDataBadge } from '../components/ui/DemoDataBadge';
import { useAuth } from '../context/AuthContext';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-6 shadow-xs border border-slate-200 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-heading text-2xl font-bold text-slate-900">
              Welcome back, {user?.full_name || 'Researcher'}
            </h1>
            <DemoDataBadge />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Ready to analyze packaged foods with the 2023 Nutri-Score revision and explainable ML.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/scanner">
            <Button leftIcon={<Scan className="h-4 w-4" />}>
              Scan Product
            </Button>
          </Link>
          <Link to="/comparison">
            <Button variant="outline">
              Compare Foods
            </Button>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Products Scanned
              </span>
              <div className="rounded-lg bg-brand-50 p-2 text-brand-600">
                <Scan className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 text-2xl font-bold text-slate-900">42</div>
            <div className="mt-1 flex items-center gap-1.5 text-2xs text-emerald-600 font-medium">
              <TrendingUp className="h-3 w-3" />
              <span>+8 this week</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Average Nutri-Score
              </span>
              <Badge variant="nutriB" size="sm">Grade B</Badge>
            </div>
            <div className="mt-3 text-2xl font-bold text-slate-900">+2.4 pts</div>
            <div className="mt-1 text-2xs text-slate-400">Nutritional balance indicator</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Healthy Substitutes
              </span>
              <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
                <Sparkles className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 text-2xl font-bold text-slate-900">18 Identified</div>
            <div className="mt-1 text-2xs text-slate-400">A* graph search recommendations</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Allergen Safety
              </span>
              <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                <ShieldCheck className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 text-2xl font-bold text-emerald-600">Active (0 flags)</div>
            <div className="mt-1 text-2xs text-slate-400">Peanut & dairy filters configured</div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Launch & Recent Scans */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle>Recent Analyzed Products</CardTitle>
                <p className="text-xs text-slate-500">Quick access to previously evaluated products</p>
              </div>
              <Link to="/history">
                <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-slate-100">
                {[
                  { name: 'Oat Milk Organic 1L', brand: 'Oatly', grade: 'nutriB', time: '10 mins ago', barcode: '7394376616037' },
                  { name: 'Hazelnut Spread 400g', brand: 'Nutella', grade: 'nutriE', time: '2 hours ago', barcode: '3017620422003' },
                  { name: 'Whole Wheat Bread 500g', brand: 'Nature First', grade: 'nutriA', time: 'Yesterday', barcode: '8901234567890' },
                ].map((item) => (
                  <div key={item.barcode} className="flex items-center justify-between py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-900">{item.name}</div>
                        <div className="text-xs text-slate-400">{item.brand} • {item.time}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={item.grade as any} size="sm">
                        {item.grade.replace('nutri', 'Grade ')}
                      </Badge>
                      <Link to={`/analysis/${item.barcode}`}>
                        <Button variant="outline" size="sm">
                          Inspect
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>AI Framework Status</CardTitle>
              <p className="text-xs text-slate-500">Engineered models & pipeline</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                  <span>Nutri-Score 2023 Revision</span>
                  <span className="text-emerald-600">Operational</span>
                </div>
                <p className="mt-1 text-2xs text-slate-500">Deterministic scoring per official technical charter</p>
              </div>

              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                  <span>Supervised Classifier</span>
                  <span className="text-emerald-600">LightGBM v2.1</span>
                </div>
                <p className="mt-1 text-2xs text-slate-500">A–E multiclass risk classification with TreeSHAP</p>
              </div>

              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                  <span>Label Consistency Residual</span>
                  <span className="text-blue-600">Active Screening</span>
                </div>
                <p className="mt-1 text-2xs text-slate-500">Atwater energy density residual comparison</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
