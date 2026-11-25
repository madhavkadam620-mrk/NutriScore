import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  Scale,
  RefreshCw,
  AlertCircle,
  Database,
  Package,
  Layers,
  BrainCircuit,
  MessageSquare,
  Send,
  Leaf,
  Info,
  BookOpen,
} from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

import { productService, Product } from '../services/product.service';
import { getApiErrorMessage } from '../services/api.service';

import {
  mlService,
  MLPredictionOutput,
  RiskScreeningOutput,
  IngredientIntelligenceOutput,
} from '../services/ml.service';

import { useAuth } from '../context/AuthContext';
import { storeFood } from '../services/library.service';
import { useLanguage } from '../context/LanguageContext';

// NOVA consumer-friendly colours
const NOVA_COLORS: Record<number, string> = {
  1: 'bg-green-50 border-green-200',
  2: 'bg-blue-50 border-blue-200',
  3: 'bg-amber-50 border-amber-200',
  4: 'bg-red-50 border-red-200',
};

export const AnalysisPage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [saveMessage, setSaveMessage] = useState('');
  const [mlError, setMlError] = useState('');
  const { barcode } = useParams<{ barcode: string }>();

  const activeBarcode = barcode || '3017620422003';

  // Product states
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // ML and intelligence states
  const [mlPrediction, setMlPrediction] = useState<MLPredictionOutput | null>(null);
  const [riskScreening, setRiskScreening] = useState<RiskScreeningOutput | null>(null);
  const [ingredientIntel, setIngredientIntel] = useState<IngredientIntelligenceOutput | null>(null);
  const [mlLoading, setMlLoading] = useState<boolean>(false);

  // Assistant chat states
  const [chatQuery, setChatQuery] = useState<string>('');

  const [chatMessages, setChatMessages] = useState<
    Array<{ sender: 'user' | 'assistant'; text: string }>
  >([
    {
      sender: 'assistant',
      text: 'Hello! I am NutriScan Assistant. Ask me anything about this product’s ingredients, processing level, sugar content, or dietary considerations!',
    },
  ]);

  const [chatLoading, setChatLoading] = useState<boolean>(false);

  // Fetch product and run ML pipeline
  useEffect(() => {
    let isMounted = true;

    const fetchProductAndRunML = async () => {
      setLoading(true);
      setMlError('');
      setSaveMessage('');
      setProduct(null);
      setError(null);

      setMlPrediction(null);
      setRiskScreening(null);
      setIngredientIntel(null);

      try {
        const data = await productService.getProductByBarcode(activeBarcode);

        if (!isMounted) return;

        setProduct(data);
        if (user?.id) { try { storeFood(user.id, 'history', data, activeBarcode); } catch { /* browser storage unavailable */ } }
        setLoading(false);

        // Run ML and AI intelligence pipeline in parallel using Promise.allSettled
        setMlLoading(true);

        const primaryNf =
          data.nutrition_facts?.find((n) => n.per_100g) ||
          data.nutrition_facts?.[0];

        const ingText =
          data.raw_ingredient_text ||
          data.ingredients?.map((i) => i.name || i.clean_name).join(', ') ||
          '';

        try {
          const [mlResult, riskResult, ingResult] = await Promise.allSettled([
            mlService.predictNovaGroup({
              barcode: data.barcode || activeBarcode,
              energy_kcal: primaryNf?.calories,
              proteins: primaryNf?.protein,
              carbohydrates: primaryNf?.carbohydrates,
              fat: primaryNf?.total_fat,
              sugars: primaryNf?.sugar,
              saturated_fat: primaryNf?.saturated_fat,
              fiber: primaryNf?.dietary_fiber,
              sodium: primaryNf?.sodium,
            }),
            mlService.getRiskScreening({
              calories: primaryNf?.calories,
              sugar: primaryNf?.sugar,
              saturated_fat: primaryNf?.saturated_fat,
              sodium: primaryNf?.sodium,
            }),
            mlService.getIngredientIntelligence({
              ingredients_text: ingText,
              allergens: data.allergens,
              additives: data.additives,
            }),
          ]);

          if (isMounted) {
            const failures = [mlResult, riskResult, ingResult].filter(r => r.status === 'rejected');
            if (failures.length) setMlError(failures.map(r => r.status === 'rejected' ? getApiErrorMessage(r.reason) : '').join(' · '));
            if (mlResult.status === 'fulfilled') setMlPrediction(mlResult.value);
            if (riskResult.status === 'fulfilled') setRiskScreening(riskResult.value);
            if (ingResult.status === 'fulfilled') setIngredientIntel(ingResult.value);
          }
        } catch (mlErr) {
          console.error('Error invoking ML pipeline services:', mlErr);
        } finally {
          if (isMounted) {
            setMlLoading(false);
          }
        }
      } catch (err: unknown) {
        if (isMounted) {
          setError(
            getApiErrorMessage(
              err,
              `Unable to locate product with barcode ${activeBarcode}. Open Food Facts may not contain this item yet or the network is unreachable.`
            )
          );
          setLoading(false);
        }
      }
    };

    fetchProductAndRunML();

    return () => {
      isMounted = false;
    };
  }, [activeBarcode, user?.id]);

  // Primary nutrition facts
  const primaryNf =
    product?.nutrition_facts?.find((n) => n.per_100g) ||
    product?.nutrition_facts?.[0];

  // Handle Assistant submit
  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!chatQuery.trim() || chatLoading) return;

    const userText = chatQuery.trim();

    setChatMessages((prev) => [
      ...prev,
      { sender: 'user', text: userText },
    ]);

    setChatQuery('');
    setChatLoading(true);

    try {
      const answer = await mlService.queryAssistant(userText, {
        name: product?.name,

        nutrition_facts: {
          calories: primaryNf?.calories,
          sugar: primaryNf?.sugar,
          sodium: primaryNf?.sodium,
          protein: primaryNf?.protein,
        },

        predicted_nova: mlPrediction?.predicted_nova_group,
        allergens: product?.allergens,
        additives: product?.additives,
      });

      setChatMessages((prev) => [
        ...prev,
        { sender: 'assistant', text: answer },
      ]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: 'Apologies, I encountered an issue retrieving that information. Please try again.',
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">

      {/* Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="flex items-center gap-3">
          <Link to="/scanner">
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
            >
              Back to Scanner
            </Button>
          </Link>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading text-xl font-bold text-slate-900">
                Nutritional Risk Analysis & Explainable Intelligence
              </h1>

              <Badge variant="success" size="sm">
                Live Data & ML
              </Badge>
            </div>

            <p className="text-xs text-slate-500 font-mono">
              Barcode: {activeBarcode}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {product && user && <Button variant="outline" onClick={() => { try { storeFood(user.id, 'saved', product, activeBarcode); setSaveMessage('Product saved.'); } catch { setSaveMessage('Browser storage unavailable.'); } }}>Save product</Button>}
          <Link to={`/comparison?b1=${activeBarcode}`}>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Scale className="h-4 w-4" />}
            >
              Compare
            </Button>
          </Link>

          <Link to={`/alternatives?target=${activeBarcode}`}>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Sparkles className="h-4 w-4" />}
            >
              Find Healthier Substitutes
            </Button>
          </Link>
        </div>
      </div>

      {saveMessage && <p role="status">{saveMessage}</p>}
      {mlError && <p role="alert" className="text-amber-700">Some analysis services failed: {mlError}</p>}
      {/* Loading State */}
      {loading && (
        <Card>
          <CardContent className="p-12 text-center flex flex-col items-center">
            <RefreshCw className="h-10 w-10 text-brand-500 animate-spin mb-3" />

            <h3 className="text-base font-semibold text-slate-800">
              Querying Product Knowledge Graph & Computing Intelligence...
            </h3>

            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Retrieving standardized nutritional facts and evaluating machine learning classifiers for barcode{' '}
              <span className="font-mono">{activeBarcode}</span>.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Error State */}
      {!loading && error && (
        <Card className="border-red-200 bg-red-50/50">
          <CardContent className="p-8 text-center flex flex-col items-center">
            <AlertCircle className="h-10 w-10 text-red-500 mb-3" />

            <h3 className="text-base font-semibold text-red-900">
              Product Identification Notice
            </h3>

            <p className="text-xs text-red-700 mt-1 max-w-md">
              {error}
            </p>

            <div className="mt-4 flex gap-3">
              <Link to="/scanner">
                <Button variant="outline" size="sm">
                  Try Another Barcode
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Live Product Content */}
      {!loading && product && (
        <>

          {/* Product Summary Header Card */}
          <Card>
            <CardContent className="p-6">

              <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">

                <div className="flex gap-4">

                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="h-28 w-28 object-contain rounded-lg border border-slate-200 bg-white p-1 shrink-0"
                    />
                  ) : (
                    <div className="h-28 w-28 rounded-lg border border-slate-200 bg-slate-100 flex items-center justify-center shrink-0">
                      <Package className="h-10 w-10 text-slate-400" />
                    </div>
                  )}

                  <div className="space-y-1.5">

                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="info">
                        <Database className="h-3 w-3 mr-1 inline" />
                        {product.data_source === 'open_food_facts'
                          ? 'Open Food Facts (Crowdsourced)'
                          : product.data_source}
                      </Badge>

                      {mlPrediction && (
                        <Badge
                          variant={
                            mlPrediction.predicted_nova_group === 1
                              ? 'success'
                              : mlPrediction.predicted_nova_group === 2
                                ? 'info'
                                : mlPrediction.predicted_nova_group === 3
                                  ? 'warning'
                                  : 'danger'
                          }
                        >
                          <Layers className="h-3 w-3 mr-1 inline" />
                          {mlPrediction.predicted_nova_label}
                        </Badge>
                      )}
                    </div>

                    <h2 className="text-2xl font-bold text-slate-900">
                      {product.name}
                    </h2>

                    <p className="text-sm text-slate-500">
                      {product.brand || 'Brand unlisted'} •{' '}
                      {product.serving_size
                        ? `${product.serving_size} ${product.serving_unit || 'g'}`
                        : 'Serving unstated'}{' '}
                      •{' '}
                      <span className="text-xs">
                        {product.category || 'Uncategorized'}
                      </span>
                    </p>

                  </div>
                </div>

                {/* Key Nutrients Snapshot */}
                <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 border border-slate-100 sm:grid-cols-4 shrink-0">

                  <div>
                    <span className="text-2xs uppercase text-slate-400 font-semibold">
                      Energy
                    </span>

                    <div className="text-base font-bold text-slate-900">
                      {primaryNf?.calories !== null && primaryNf?.calories !== undefined
                        ? `${primaryNf.calories} kcal`
                        : 'Not declared'}
                    </div>
                  </div>

                  <div>
                    <span className="text-2xs uppercase text-slate-400 font-semibold">
                      Sugars
                    </span>

                    <div className="text-base font-bold text-slate-900">
                      {primaryNf?.sugar !== null && primaryNf?.sugar !== undefined
                        ? `${primaryNf.sugar} g`
                        : 'Not declared'}
                    </div>
                  </div>

                  <div>
                    <span className="text-2xs uppercase text-slate-400 font-semibold">
                      Sat. Fat
                    </span>

                    <div className="text-base font-bold text-slate-900">
                      {primaryNf?.saturated_fat !== null && primaryNf?.saturated_fat !== undefined
                        ? `${primaryNf.saturated_fat} g`
                        : 'Not declared'}
                    </div>
                  </div>

                  <div>
                    <span className="text-2xs uppercase text-slate-400 font-semibold">
                      Sodium
                    </span>

                    <div className="text-base font-bold text-slate-900">
                      {primaryNf?.sodium !== null && primaryNf?.sodium !== undefined
                        ? `${primaryNf.sodium} mg`
                        : 'Not declared'}
                    </div>
                  </div>

                </div>
              </div>
            </CardContent>
          </Card>

          {/* Machine Learning and Nutritional Risk */}
          <div className="grid gap-6 lg:grid-cols-2">

            {/* NOVA Classification and SHAP */}
            <Card className="border-brand-100 bg-brand-50/20">
              <CardHeader>
                <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <BrainCircuit className="h-5 w-5 text-brand-600" />
                  <span>ML Nutritional Risk & NOVA Classification</span>
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-4 text-sm">

                {mlLoading ? (
                  <div className="flex items-center gap-2 text-slate-500 py-4 justify-center">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>
                      Evaluating Gradient Boosting primary model & computing SHAP attributions...
                    </span>
                  </div>
                ) : mlPrediction ? (
                  <div className="space-y-3">

                    <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-200">
                      <div>
                        <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
                          Primary Model: {mlPrediction.model_version}
                        </span>

                        <div className="text-lg font-bold text-slate-900">
                          {mlPrediction.predicted_nova_label}
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-xs text-slate-500 block">
                          {t.analysis.modelProbability}
                        </span>

                        <div className="text-base font-bold text-brand-700">
                          {(mlPrediction.confidence_score * 100).toFixed(1)}%
                        </div>

                        <span className="text-2xs text-slate-400 block font-normal">
                          {t.analysis.uncalibratedSoftmax}
                        </span>
                      </div>
                    </div>

                    {/* Prediction Disclaimer */}
                    <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-2xs text-amber-900">
                      <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600" />
                      <span>{t.nova.predictionDisclaimer}</span>
                    </div>

                    {/* Predicted NOVA Group Explanation */}
                    {mlPrediction.predicted_nova_group >= 1 &&
                      mlPrediction.predicted_nova_group <= 4 &&
                      (() => {
                        const novaGroup = mlPrediction.predicted_nova_group as 1 | 2 | 3 | 4;
                        const info = t.nova.groups[novaGroup];

                        const colorClass =
                          NOVA_COLORS[novaGroup] || 'bg-slate-50 border-slate-200';

                        return (
                          <div className={`rounded-lg border p-3 space-y-1 ${colorClass}`}>
                            <div className="text-xs font-bold text-slate-800">
                              {info.label}
                            </div>

                            <p className="text-2xs text-slate-700 leading-relaxed">
                              {info.explanation}
                            </p>

                            <p className="text-2xs text-slate-500 italic">
                              <span className="font-semibold not-italic">
                                Examples:{' '}
                              </span>
                              {info.examples}
                            </p>

                            <p className="text-2xs text-slate-400 italic mt-1">
                              {t.nova.examplesDisclaimer}
                            </p>
                          </div>
                        );
                      })()}

                    {/* Class Probability Distribution */}
                    <div>
                      <span className="text-2xs uppercase font-bold text-slate-500 tracking-wider">
                        {t.analysis.classProbabilities}
                      </span>

                      <div className="grid grid-cols-4 gap-2 mt-1">
                        {Object.entries(mlPrediction.class_probabilities).map(
                          ([cls, prob]) => (
                            <div
                              key={cls}
                              className="bg-white p-2 rounded border border-slate-100 text-center"
                            >
                              <div className="text-2xs font-semibold text-slate-600">
                                {cls}
                              </div>

                              <div className="text-xs font-bold text-slate-900">
                                {(prob * 100).toFixed(0)}%
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    </div>

                    {/* SHAP Feature Contributions */}
                    <div className="pt-2">
                      <div className="flex justify-between items-center">
                        <span className="text-2xs uppercase font-bold text-slate-500 tracking-wider">
                          {t.analysis.shapAttribution} ({mlPrediction.explanation_method})
                        </span>

                        <span className="text-2xs text-slate-400">
                          Status: {mlPrediction.explanation_status}
                        </span>
                      </div>

                      <div className="space-y-1.5 mt-1.5">
                        {mlPrediction.shap_contributions.length > 0 ? (
                          mlPrediction.shap_contributions.slice(0, 5).map((c, i) => (
                            <div
                              key={i}
                              className="flex justify-between items-center text-xs p-2 bg-white rounded border border-slate-100"
                            >
                              <span className="text-slate-700 font-medium">
                                {c.feature}
                              </span>

                              <span
                                className={`font-semibold ${c.direction === 'increases_risk'
                                  ? 'text-red-600'
                                  : 'text-emerald-600'
                                  }`}
                              >
                                {c.direction === 'increases_risk' ? '+' : ''}
                                {c.contribution.toFixed(4)} (
                                {c.direction === 'increases_risk'
                                  ? t.risk.elevatesRisk
                                  : t.risk.favorable}
                                )
                              </span>
                            </div>
                          ))
                        ) : (
                          <p className="text-xs text-slate-400 italic">
                            SHAP attribution unavailable for this inference.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Model Limitations */}
                    {mlPrediction.model_limitations && (
                      <div className="mt-2 p-2.5 bg-amber-50/70 border border-amber-200 rounded text-2xs text-amber-900 leading-relaxed">
                        <span className="font-bold">
                          {t.analysis.modelLimitations}:{' '}
                        </span>
                        {mlPrediction.model_limitations}
                      </div>
                    )}

                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">
                    ML prediction is currently unavailable.
                  </p>
                )}

              </CardContent>
            </Card>

            {/* Nutritional Risk Profiling */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  <span>WHO / UK FSA Nutritional Risk Screening</span>
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-3 text-sm">

                {riskScreening ? (
                  <div className="space-y-3">

                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <span className="text-xs font-medium text-slate-700">
                        {riskScreening.overall_summary}
                      </span>

                      <Badge variant={riskScreening.badge_variant as any}>
                        {riskScreening.high_risk_factors_count} High Risk Indicator(s)
                      </Badge>
                    </div>

                    <div className="divide-y divide-slate-100 text-xs">
                      {Object.entries(riskScreening.nutrient_screenings).map(
                        ([k, item]) => (
                          <div
                            key={k}
                            className="py-2 flex justify-between items-center"
                          >
                            <div>
                              <span className="font-semibold text-slate-800 capitalize">
                                {k.replace('_', ' ')}
                              </span>

                              <p className="text-2xs text-slate-500">
                                {item.interpretation}
                              </p>
                            </div>

                            <Badge
                              variant={
                                item.level === 'Low'
                                  ? 'success'
                                  : item.level === 'Moderate'
                                    ? 'warning'
                                    : 'danger'
                              }
                              size="sm"
                            >
                              {item.level}
                            </Badge>
                          </div>
                        )
                      )}
                    </div>

                    <p className="text-2xs text-slate-400 italic pt-1">
                      {riskScreening.scientific_disclaimer}
                    </p>

                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">
                    Screening metrics loading...
                  </p>
                )}

              </CardContent>
            </Card>

          </div>

          {/* Ingredient Intelligence */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Leaf className="h-5 w-5 text-brand-600" />
                <span>Ingredient Intelligence & Additive Breakdown</span>
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">

              {ingredientIntel ? (
                <div className="space-y-4">

                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <span>Processing Indicator:</span>
                    <span className="text-slate-900">
                      {ingredientIntel.processing_risk}
                    </span>
                  </div>

                  {/* Identified UPF Markers */}
                  {ingredientIntel.identified_upf_markers.length > 0 && (
                    <div>
                      <span className="text-2xs uppercase font-bold text-red-700 tracking-wider">
                        Ultra-Processing Markers Detected (
                        {ingredientIntel.identified_upf_markers.length})
                      </span>

                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {ingredientIntel.identified_upf_markers.map((m, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 text-2xs font-semibold bg-red-50 text-red-800 border border-red-200 rounded-md"
                          >
                            {m.marker} ({m.category})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Added Sugars */}
                  {ingredientIntel.identified_added_sugars.length > 0 && (
                    <div>
                      <span className="text-2xs uppercase font-bold text-amber-700 tracking-wider">
                        Added Sugars Identified
                      </span>

                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {ingredientIntel.identified_added_sugars.map((s, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 text-2xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 rounded-md"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Declared Allergens */}
                  <div>
                    <span className="text-2xs uppercase font-bold text-slate-500 tracking-wider">
                      Declared Allergens
                    </span>

                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {ingredientIntel.detected_allergens.length > 0 ? (
                        ingredientIntel.detected_allergens.map((alg, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 text-2xs font-semibold bg-red-100 text-red-800 rounded-full"
                          >
                            {alg}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400">
                          None declared in ingredients list.
                        </p>
                      )}
                    </div>
                  </div>

                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  Ingredient intelligence parsing...
                </p>
              )}

            </CardContent>
          </Card>

          {/* Learn About NOVA */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-brand-600" />
                <span>{t.nova.learnTitle}</span>
              </CardTitle>

              <p className="text-xs text-slate-500 mt-1">
                {t.nova.learnSubtitle}
              </p>
            </CardHeader>

            <CardContent className="space-y-3">
              {([1, 2, 3, 4] as const).map((n) => {
                const info = t.nova.groups[n];

                const colorClass =
                  NOVA_COLORS[n] || 'bg-slate-50 border-slate-200';

                return (
                  <div
                    key={n}
                    className={`rounded-lg border p-3 space-y-1 ${colorClass}`}
                  >
                    <div className="text-xs font-bold text-slate-800">
                      {info.label}
                    </div>

                    <p className="text-2xs text-slate-700 leading-relaxed">
                      {info.explanation}
                    </p>

                    <p className="text-2xs text-slate-500 italic">
                      <span className="font-semibold not-italic">
                        Examples:{' '}
                      </span>
                      {info.examples}
                    </p>
                  </div>
                );
              })}

              <p className="text-2xs text-slate-400 italic pt-1">
                {t.nova.examplesDisclaimer}
              </p>
            </CardContent>
          </Card>

          {/* NutriScan Assistant */}
          <Card className="border-blue-100 bg-blue-50/20">
            <CardHeader>
              <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-blue-600" />
                <span>NutriScan Assistant (Contextual Product Q&A)</span>
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">

              <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                {chatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                  >
                    <div
                      className={`max-w-lg rounded-xl p-3 text-xs leading-relaxed ${msg.sender === 'user'
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm'
                        }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}

                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-slate-200 rounded-xl p-2.5 text-xs text-slate-500 flex items-center gap-2">
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      <span>
                        Assistant is formulating factual response...
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <form
                onSubmit={handleChatSubmit}
                className="flex gap-2 pt-2"
              >
                <Input
                  value={chatQuery}
                  onChange={(e) => setChatQuery(e.target.value)}
                  placeholder="Ask about this product's sugar, additives, allergens, or healthy alternatives..."
                  className="flex-1"
                />

                <Button
                  type="submit"
                  disabled={chatLoading || !chatQuery.trim()}
                  rightIcon={<Send className="h-4 w-4" />}
                >
                  Ask
                </Button>
              </form>

            </CardContent>
          </Card>

        </>
      )}

    </div>
  );
};