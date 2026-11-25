import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Sparkles,
  Search,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  TrendingDown,
  Leaf,
  Info,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { productService, Product } from '../services/product.service';
import { mlService, AlternativeProductItem, AlternativesResponse } from '../services/ml.service';
import { getApiErrorMessage } from '../services/api.service';
import { useLanguage } from '../context/LanguageContext';

const NOVA_COLORS: Record<number, string> = {
  1: 'bg-green-100 text-green-800 border-green-200',
  2: 'bg-blue-100 text-blue-800 border-blue-200',
  3: 'bg-amber-100 text-amber-800 border-amber-200',
  4: 'bg-red-100 text-red-800 border-red-200',
};

const KEY_NUTRIENTS = [
  { key: 'energy-kcal', label: 'Energy', unit: 'kcal', higherIsBetter: false },
  { key: 'sugars', label: 'Sugars', unit: 'g', higherIsBetter: false },
  { key: 'sodium', label: 'Sodium', unit: 'g', higherIsBetter: false },
  { key: 'saturated-fat', label: 'Sat. Fat', unit: 'g', higherIsBetter: false },
  { key: 'proteins', label: 'Protein', unit: 'g', higherIsBetter: true },
  { key: 'fiber', label: 'Fiber', unit: 'g', higherIsBetter: true },
];

function formatNutrient(val: unknown, unit: string): string {
  if (val === null || val === undefined || val === '') return 'N/A';
  const n = typeof val === 'number' ? val : parseFloat(String(val));
  if (isNaN(n)) return 'N/A';
  return `${n.toFixed(1)} ${unit}`;
}

export const AlternativesPage: React.FC = () => {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const initialBarcode = searchParams.get('target') || '';

  const [query, setQuery] = useState(initialBarcode);
  const [novaLimit, setNovaLimit] = useState(3);

  // Product loading
  const [product, setProduct] = useState<Product | null>(null);
  const [productLoading, setProductLoading] = useState(false);
  const [productError, setProductError] = useState<string | null>(null);

  // Alternatives loading
  const [result, setResult] = useState<AlternativesResponse | null>(null);
  const [altLoading, setAltLoading] = useState(false);
  const [altError, setAltError] = useState<string | null>(null);

  const fetchAlternatives = useCallback(async (barcode: string, prod: Product) => {
    setAltLoading(true);
    setAltError(null);
    setResult(null);
    try {
      const nf = prod.nutrition_facts?.find((n) => n.per_100g) || prod.nutrition_facts?.[0];
      const res = await mlService.getAlternatives(
        barcode,
        prod.category || undefined,
        novaLimit,
        nf?.sugar ?? undefined,
        nf?.sodium !== null && nf?.sodium !== undefined ? nf.sodium / 1000 : undefined, // convert mg → g for index
        nf?.saturated_fat ?? undefined,
      );
      setResult(res);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
          : undefined;
      setAltError(msg || 'Could not load alternatives from the backend.');
    } finally {
      setAltLoading(false);
    }
  }, [novaLimit]);

  const handleSearch = useCallback(async (e?: React.FormEvent, customQuery?: string) => {
    if (e) e.preventDefault();
    const q = (customQuery !== undefined ? customQuery : query).trim();
    if (!q) return;

    setProductLoading(true);
    setProductError(null);
    setProduct(null);
    setResult(null);

    try {
      // Try as barcode first (pure digits), otherwise navigate to analysis which resolves names
      const prod = await productService.getProductByBarcode(q);
      setProduct(prod);
      const barcode = prod.barcode || q;
      await fetchAlternatives(barcode, prod);
    } catch (err: unknown) {
      setProductError(
        getApiErrorMessage(err, `Product not found for "${q}". Please check the barcode and try again.`)
      );
    } finally {
      setProductLoading(false);
    }
  }, [query, fetchAlternatives]);

  // Auto-search when target query param is present or changes
  useEffect(() => {
    if (initialBarcode) {
      setQuery(initialBarcode);
      handleSearch(undefined, initialBarcode);
    }
  }, [initialBarcode, handleSearch]);

  const isLoading = productLoading || altLoading;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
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
              <h1 className="font-heading text-xl font-bold text-slate-900">{t.alternatives.title}</h1>
              <Badge variant="success" size="sm">
                <Sparkles className="h-3 w-3 mr-1 inline" />
                Live Dataset
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{t.alternatives.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Search Form */}
      <Card>
        <CardContent className="p-5">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.alternatives.barcodeOrName}
                leftIcon={<Search className="h-4 w-4" />}
                label={t.alternatives.enterBarcode}
              />
            </div>
            <div className="flex items-end gap-2">
              <div className="min-w-[180px]">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  {t.alternatives.novaFilter}
                </label>
                <select
                  value={novaLimit}
                  onChange={(e) => setNovaLimit(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                >
                  <option value={1}>NOVA 1 (Minimal)</option>
                  <option value={2}>NOVA 1–2</option>
                  <option value={3}>NOVA 1–3</option>
                </select>
              </div>
              <Button
                type="submit"
                variant="primary"
                isLoading={isLoading}
                disabled={!query.trim() || isLoading}
                leftIcon={<Search className="h-4 w-4" />}
              >
                {t.buttons.search}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Empty guidance */}
      {!isLoading && !product && !productError && !result && (
        <Card>
          <CardContent className="p-10 text-center flex flex-col items-center">
            <Sparkles className="h-12 w-12 text-brand-300 mb-3" />
            <h3 className="text-base font-semibold text-slate-800">{t.alternatives.enterProductFirst}</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Enter a barcode (e.g. <span className="font-mono font-semibold">3017620422003</span>) or product name to search.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Loading */}
      {isLoading && (
        <Card>
          <CardContent className="p-10 text-center flex flex-col items-center">
            <RefreshCw className="h-10 w-10 text-brand-500 animate-spin mb-3" />
            <h3 className="text-base font-semibold text-slate-800">{t.alternatives.searching}</h3>
            <p className="text-xs text-slate-500 mt-1">Querying product database and running recommendation engine…</p>
          </CardContent>
        </Card>
      )}

      {/* Product error */}
      {!isLoading && productError && (
        <Card className="border-red-200 bg-red-50/50">
          <CardContent className="p-8 text-center flex flex-col items-center">
            <AlertCircle className="h-10 w-10 text-red-500 mb-3" />
            <h3 className="text-base font-semibold text-red-900">Product Not Found</h3>
            <p className="text-xs text-red-700 mt-1 max-w-md">{productError}</p>
          </CardContent>
        </Card>
      )}

      {/* Target product card */}
      {!isLoading && product && (
        <Card className="border-brand-100 bg-brand-50/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              {product.image_url && (
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="h-16 w-16 object-contain rounded-lg border border-slate-200 bg-white p-1 shrink-0"
                />
              )}
              <div className="min-w-0">
                <span className="text-2xs uppercase font-semibold text-slate-500 tracking-wider">
                  {t.alternatives.targetProduct}
                </span>
                <h2 className="text-base font-bold text-slate-900 truncate">{product.name}</h2>
                <p className="text-xs text-slate-500">
                  {product.brand || 'Brand unlisted'} • {product.category || 'Uncategorised'} •{' '}
                  <span className="font-mono">{product.barcode}</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Alternatives error */}
      {!isLoading && altError && (
        <Card className="border-red-200 bg-red-50/50">
          <CardContent className="p-6 text-center flex flex-col items-center">
            <AlertCircle className="h-8 w-8 text-red-500 mb-2" />
            <p className="text-sm text-red-700">{altError}</p>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {!isLoading && result && (
        <>
          {/* Data source note */}
          <div className="flex items-start gap-2 rounded-lg bg-blue-50 border border-blue-200 p-3 text-xs text-blue-800">
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-blue-600" />
            <span>
              <strong>{t.alternatives.dataSourceNote}:</strong> {result.data_source_note}
            </span>
          </div>

          {result.alternatives.length === 0 ? (
            /* Empty state */
            <Card>
              <CardContent className="p-10 text-center flex flex-col items-center">
                <Leaf className="h-12 w-12 text-slate-300 mb-3" />
                <h3 className="text-base font-semibold text-slate-800">{t.alternatives.noAlternatives}</h3>
                <p className="text-sm text-slate-500 mt-2 max-w-md">{t.alternatives.noAlternativesDesc}</p>
                <p className="text-xs text-slate-400 mt-3">
                  Try increasing the NOVA limit or searching for a different product.
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <span className="text-sm font-semibold text-slate-800">
                  {result.alternatives.length} {t.alternatives.foundAlternatives}
                </span>
              </div>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {result.alternatives.map((alt) => (
                  <AlternativeCard key={alt.barcode} alt={alt} t={t} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

function AlternativeCard({
  alt,
  t,
}: {
  alt: AlternativeProductItem;
  t: ReturnType<typeof useLanguage>['t'];
}) {
  const novaClass = NOVA_COLORS[alt.nova_group] || 'bg-slate-100 text-slate-700';

  return (
    <Card hoverable className="flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-2xs font-bold ${novaClass}`}>
            NOVA {alt.nova_group}
          </span>
          <span className="text-2xs font-semibold text-brand-700">
            Score: +{alt.improvement_score}
          </span>
        </div>
        <CardTitle className="mt-2 text-sm leading-snug">{alt.name}</CardTitle>
        <p className="text-xs text-slate-400">{alt.brand || 'Brand not listed'}</p>
        {alt.categories && (
          <p className="text-2xs text-slate-400 mt-0.5 truncate">{alt.categories}</p>
        )}
      </CardHeader>

      <CardContent className="flex flex-col flex-1 space-y-3">
        {/* Why better */}
        {alt.recommendation_reasons.length > 0 && (
          <div>
            <span className="text-2xs uppercase font-bold text-emerald-700 tracking-wider">
              {t.alternatives.whyBetter}
            </span>
            <ul className="mt-1 space-y-1">
              {alt.recommendation_reasons.map((r, i) => (
                <li key={i} className="flex items-start gap-1.5 text-2xs text-slate-700">
                  <TrendingDown className="h-3 w-3 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Key nutrients */}
        <div>
          <span className="text-2xs uppercase font-bold text-slate-500 tracking-wider">
            {t.alternatives.nutriments}
          </span>
          <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1">
            {KEY_NUTRIENTS.map(({ key, label, unit }) => {
              const val = alt.nutriments[key] ?? alt.nutriments[`${key}_100g`];
              return (
                <div key={key} className="flex justify-between items-baseline">
                  <span className="text-2xs text-slate-500">{label}</span>
                  <span className="text-2xs font-semibold text-slate-800">
                    {formatNutrient(val, unit)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Barcode */}
        <div className="mt-auto pt-2 border-t border-slate-100">
          <span className="text-2xs font-mono text-slate-400">
            {alt.barcode}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
