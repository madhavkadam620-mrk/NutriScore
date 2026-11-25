import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Scale,
  Search,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  X,
  ArrowUpDown,
  Info,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { productService, Product, NutritionFact } from '../services/product.service';
import { getApiErrorMessage } from '../services/api.service';
import { useLanguage } from '../context/LanguageContext';

// Nutrients to compare, in order
interface NutrientDef {
  key: keyof NutritionFact;
  label: string;
  unit: string;
  /** If true, a LOWER value is considered better (for display hints only, not auto-flagging) */
  lowerIsBetter?: boolean;
}

const NUTRIENT_DEFS: NutrientDef[] = [
  { key: 'calories', label: 'Energy', unit: 'kcal' },
  { key: 'carbohydrates', label: 'Carbohydrates', unit: 'g' },
  { key: 'sugar', label: 'Sugars', unit: 'g', lowerIsBetter: true },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'total_fat', label: 'Total Fat', unit: 'g' },
  { key: 'saturated_fat', label: 'Saturated Fat', unit: 'g', lowerIsBetter: true },
  { key: 'sodium', label: 'Sodium', unit: 'mg' },
  { key: 'dietary_fiber', label: 'Dietary Fiber', unit: 'g' },
  { key: 'salt', label: 'Salt', unit: 'g', lowerIsBetter: true },
  { key: 'cholesterol', label: 'Cholesterol', unit: 'mg' },
  { key: 'energy_kj', label: 'Energy (kJ)', unit: 'kJ' },
  { key: 'potassium', label: 'Potassium', unit: 'mg' },
  { key: 'calcium', label: 'Calcium', unit: 'mg' },
  { key: 'iron', label: 'Iron', unit: 'mg' },
];

interface ProductSlotState {
  query: string;
  loading: boolean;
  error: string | null;
  product: Product | null;
}

function emptySlot(): ProductSlotState {
  return { query: '', loading: false, error: null, product: null };
}

function getNf(product: Product): NutritionFact | null {
  return product.nutrition_facts?.find((n) => n.per_100g) || product.nutrition_facts?.[0] || null;
}

function getUnit(product: Product): string {
  const nf = getNf(product);
  if (!nf) return 'per 100g';
  if (nf.per_100g) return 'per 100g';
  if (nf.per_serving) return 'per serving';
  return 'per 100g';
}

function formatValue(val: number | null | undefined, unit: string): string {
  if (val === null || val === undefined) return 'Not Available';
  return `${Number(val).toFixed(1)} ${unit}`;
}

export const ComparisonPage: React.FC = () => {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();

  const [slotA, setSlotA] = useState<ProductSlotState>(() => ({
    ...emptySlot(),
    query: searchParams.get('b1') || '',
  }));
  const [slotB, setSlotB] = useState<ProductSlotState>(emptySlot);

  const updateSlot = (
    slot: 'A' | 'B',
    patch: Partial<ProductSlotState>
  ) => {
    if (slot === 'A') setSlotA((s) => ({ ...s, ...patch }));
    else setSlotB((s) => ({ ...s, ...patch }));
  };

  const fetchProduct = async (slot: 'A' | 'B', queryOverride?: string) => {
    const rawQuery = queryOverride !== undefined ? queryOverride : (slot === 'A' ? slotA : slotB).query;
    const query = rawQuery.trim();
    if (!query) return;

    updateSlot(slot, { loading: true, error: null, product: null });
    try {
      const prod = await productService.getProductByBarcode(query);
      updateSlot(slot, { loading: false, product: prod, error: null });
    } catch (err: unknown) {
      updateSlot(slot, {
        loading: false,
        error: getApiErrorMessage(err, `Product not found for "${query}".`),
      });
    }
  };

  // Auto-fetch if b1 pre-filled
  useEffect(() => {
    if (slotA.query) {
      fetchProduct('A');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bothLoaded = !!slotA.product && !!slotB.product;
  const nfA = slotA.product ? getNf(slotA.product) : null;
  const nfB = slotB.product ? getNf(slotB.product) : null;

  // Which nutrients have at least one non-null value across both products
  const relevantNutrients = NUTRIENT_DEFS.filter(
    (nd) =>
      (nfA && nfA[nd.key] !== null && nfA[nd.key] !== undefined) ||
      (nfB && nfB[nd.key] !== null && nfB[nd.key] !== undefined)
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link to="/scanner">
            <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              {t.buttons.backToScanner}
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading text-xl font-bold text-slate-900">{t.comparison.title}</h1>
              <Badge variant="info" size="sm">
                <Scale className="h-3 w-3 mr-1 inline" />
                Live Data
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{t.comparison.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Product Selector Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        <ProductSelector
          slot="A"
          label={t.comparison.product1Label}
          state={slotA}
          onQueryChange={(q) => updateSlot('A', { query: q })}
          onFetch={() => fetchProduct('A')}
          onClear={() => updateSlot('A', { ...emptySlot() })}
          t={t}
        />
        <ProductSelector
          slot="B"
          label={t.comparison.product2Label}
          state={slotB}
          onQueryChange={(q) => updateSlot('B', { query: q })}
          onFetch={() => fetchProduct('B')}
          onClear={() => updateSlot('B', { ...emptySlot() })}
          t={t}
        />
      </div>

      {/* Nutrient Comparison Table */}
      {bothLoaded && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ArrowUpDown className="h-4 w-4 text-brand-600" />
                {t.comparison.nutrientComparison}
              </CardTitle>
              <div className="flex gap-3 text-xs text-slate-500">
                <span>{getUnit(slotA.product!)} / {getUnit(slotB.product!)}</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-2 px-3 font-semibold text-slate-700 w-40">Nutrient</th>
                  <th className="text-center py-2 px-3 font-semibold text-slate-700 max-w-[180px]">
                    <span className="block truncate" title={slotA.product?.name}>
                      {slotA.product!.name}
                    </span>
                    <span className="text-2xs text-slate-400 font-normal">{slotA.product!.brand}</span>
                  </th>
                  <th className="text-center py-2 px-3 font-semibold text-slate-700 max-w-[180px]">
                    <span className="block truncate" title={slotB.product?.name}>
                      {slotB.product!.name}
                    </span>
                    <span className="text-2xs text-slate-400 font-normal">{slotB.product!.brand}</span>
                  </th>
                  <th className="text-left py-2 px-3 font-semibold text-slate-500 text-xs w-28">Difference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {relevantNutrients.map((nd) => {
                  const valA = nfA ? (nfA[nd.key] as number | null | undefined) : null;
                  const valB = nfB ? (nfB[nd.key] as number | null | undefined) : null;
                  const bothPresent =
                    valA !== null && valA !== undefined && valB !== null && valB !== undefined;

                  let aHighlight = '';
                  let bHighlight = '';
                  let diffText = '—';

                  if (bothPresent) {
                    const diff = (valA as number) - (valB as number);
                    if (Math.abs(diff) > 0.01) {
                      diffText = diff > 0 ? `A +${diff.toFixed(1)}` : `B +${Math.abs(diff).toFixed(1)}`;
                      // Visually mark lower/higher — neutral (not "better/worse") for most
                      aHighlight = diff < 0 ? 'text-emerald-700 font-semibold' : diff > 0 ? 'text-amber-700' : '';
                      bHighlight = diff > 0 ? 'text-emerald-700 font-semibold' : diff < 0 ? 'text-amber-700' : '';
                    }
                  }

                  return (
                    <tr key={nd.key} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-2 px-3 font-medium text-slate-700 text-xs">{nd.label}</td>
                      <td className={`py-2 px-3 text-center text-xs ${aHighlight}`}>
                        {formatValue(valA as number | null | undefined, nd.unit)}
                      </td>
                      <td className={`py-2 px-3 text-center text-xs ${bHighlight}`}>
                        {formatValue(valB as number | null | undefined, nd.unit)}
                      </td>
                      <td className="py-2 px-3 text-xs text-slate-400">{diffText}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Summary note */}
      {bothLoaded && (
        <div className="flex items-start gap-2 rounded-lg bg-blue-50 border border-blue-200 p-3 text-xs text-blue-800">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-blue-600" />
          <span>{t.comparison.contextNote}</span>
        </div>
      )}

      {/* Guidance when not both loaded */}
      {!bothLoaded && !slotA.loading && !slotB.loading && (
        <Card>
          <CardContent className="p-10 text-center flex flex-col items-center">
            <Scale className="h-12 w-12 text-slate-300 mb-3" />
            <h3 className="text-base font-semibold text-slate-800">{t.comparison.selectBothProducts}</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Enter a barcode (e.g. <span className="font-mono font-semibold">3017620422003</span>) for each product slot above.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

interface ProductSelectorProps {
  slot: 'A' | 'B';
  label: string;
  state: ProductSlotState;
  onQueryChange: (q: string) => void;
  onFetch: () => void;
  onClear: () => void;
  t: ReturnType<typeof useLanguage>['t'];
}

function ProductSelector({ slot, label, state, onQueryChange, onFetch, onClear, t }: ProductSelectorProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFetch();
  };

  return (
    <Card className={slot === 'A' ? 'border-brand-200' : 'border-emerald-200'}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-bold text-slate-900">{label}</CardTitle>
          {state.product && (
            <button
              onClick={onClear}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              title={t.comparison.removeProduct}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {!state.product ? (
          <form onSubmit={handleSubmit} className="space-y-2">
            <Input
              value={state.query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={t.comparison.searchByBarcodeOrName}
              leftIcon={<Search className="h-4 w-4" />}
              label={t.comparison.enterBarcode}
            />
            <Button
              type="submit"
              variant={slot === 'A' ? 'primary' : 'secondary'}
              size="sm"
              className="w-full"
              isLoading={state.loading}
              disabled={!state.query.trim() || state.loading}
              leftIcon={<Search className="h-4 w-4" />}
            >
              {t.comparison.fetchProduct}
            </Button>
          </form>
        ) : null}

        {/* Loading */}
        {state.loading && (
          <div className="flex items-center gap-2 text-sm text-slate-500 py-4 justify-center">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span>{t.comparison.comparingProducts}</span>
          </div>
        )}

        {/* Error */}
        {state.error && !state.loading && (
          <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-500" />
            <span>{state.error}</span>
          </div>
        )}

        {/* Product loaded */}
        {state.product && !state.loading && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              {state.product.image_url ? (
                <img
                  src={state.product.image_url}
                  alt={state.product.name}
                  className="h-16 w-16 object-contain rounded-lg border border-slate-200 bg-white p-1 shrink-0"
                />
              ) : (
                <div className="h-16 w-16 rounded-lg border border-slate-200 bg-slate-100 flex items-center justify-center shrink-0 text-slate-400 text-lg font-bold">
                  {state.product.name.charAt(0)}
                </div>
              )}
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 leading-tight">{state.product.name}</h3>
                <p className="text-xs text-slate-500">
                  {state.product.brand || 'Brand unlisted'}
                </p>
                <p className="text-xs text-slate-400">
                  {state.product.category || 'Uncategorised'}
                </p>
                <p className="text-2xs font-mono text-slate-400 mt-0.5">{state.product.barcode}</p>
              </div>
            </div>

            {/* Quick nutrient snapshot */}
            {(() => {
              const nf = getNf(state.product);
              if (!nf) return <p className="text-xs text-slate-400 italic">No nutritional data available.</p>;
              return (
                <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-3 border border-slate-100 text-xs">
                  {[
                    { label: 'Energy', val: nf.calories, unit: 'kcal' },
                    { label: 'Sugars', val: nf.sugar, unit: 'g' },
                    { label: 'Protein', val: nf.protein, unit: 'g' },
                    { label: 'Sodium', val: nf.sodium, unit: 'mg' },
                  ].map(({ label, val, unit }) => (
                    <div key={label}>
                      <span className="text-slate-500">{label}: </span>
                      <span className="font-semibold text-slate-900">
                        {val !== null && val !== undefined ? `${Number(val).toFixed(1)} ${unit}` : t.comparison.notAvailable}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* Clear and search again */}
            <Button
              variant="outline"
              size="sm"
              onClick={onClear}
              className="w-full"
              leftIcon={<X className="h-3.5 w-3.5" />}
            >
              {t.comparison.removeProduct} & Search Again
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
