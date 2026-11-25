"""
Reproducible Machine Learning Training and Evaluation Pipeline for NOVA Food Processing Classification.
NutriScan AI - Academic Food Intelligence Platform
"""

import csv
import json
import os
import joblib
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.model_selection import train_test_split, StratifiedKFold
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, ExtraTreesClassifier, GradientBoostingClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    balanced_accuracy_score,
    classification_report,
    confusion_matrix
)
import shap

# Paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.path.join(BASE_DIR, "..", "datasets", "raw", "open_food_facts_india_raw.csv")
MODEL_DIR = os.path.join(BASE_DIR, "ml", "models")
RESULTS_DIR = os.path.join(BASE_DIR, "ml", "results")
os.makedirs(MODEL_DIR, exist_ok=True)
os.makedirs(RESULTS_DIR, exist_ok=True)

FEATURES = [
    "energy-kcal",
    "proteins",
    "carbohydrates",
    "fat",
    "sugars",
    "saturated-fat",
    "fiber",
    "sodium"
]

def extract_nutriments(raw_json):
    """
    Safely parse nutriment array and extract per-100g numeric values.
    Unit conversions: mg -> g for sodium/salt. Rejects unsupported units.
    Rejects physically implausible values (>100g/100g or >1000kcal/100g).
    """
    try:
        data = json.loads(raw_json or "[]")
    except (json.JSONDecodeError, TypeError):
        return {}

    result = {}
    for item in data:
        name = item.get("name")
        if name not in FEATURES:
            continue
        val = item.get("100g")
        if val is None:
            continue
        try:
            val = float(val)
        except (ValueError, TypeError):
            continue

        unit = str(item.get("unit") or "").lower()
        if unit == "mg":
            val /= 1000.0
        elif name == "energy-kcal" and unit != "kcal":
            continue
        elif name != "energy-kcal" and unit != "g":
            continue

        if not np.isfinite(val) or val < 0:
            continue
        if name != "energy-kcal" and val > 100.0:
            continue
        if name == "energy-kcal" and val > 1000.0:
            continue

        if name not in result:
            result[name] = val

    return result

def load_dataset():
    print(f"Loading raw dataset from {DATA_PATH}...")
    X_rows = []
    y_labels = []
    barcodes = []
    products_meta = []
    seen_codes = set()

    with open(DATA_PATH, encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            code = (row.get("code") or "").strip()
            nova = (row.get("nova_group") or "").strip()

            if not code or code in seen_codes:
                continue
            if nova not in ("1", "2", "3", "4"):
                continue

            seen_codes.add(code)
            nutriment_dict = extract_nutriments(row.get("nutriments"))

            row_feats = [nutriment_dict.get(f, np.nan) for f in FEATURES]
            X_rows.append(row_feats)
            y_labels.append(int(nova))
            barcodes.append(code)

            # Extract basic product metadata for recommendation index
            pn = row.get("product_name") or ""
            name_str = code
            if pn.startswith("["):
                try:
                    parsed_pn = json.loads(pn)
                    if parsed_pn and isinstance(parsed_pn, list):
                        name_str = parsed_pn[0].get("text", code)
                except:
                    pass
            elif pn:
                name_str = pn

            products_meta.append({
                "code": code,
                "name": name_str,
                "brand": row.get("brands", ""),
                "categories": row.get("categories", ""),
                "nova_group": int(nova),
                "nutriments": nutriment_dict
            })

    X = np.array(X_rows, dtype=float)
    y = np.array(y_labels, dtype=int)
    print(f"Extracted {len(y)} validated records across 4 NOVA classes.")
    return X, y, barcodes, products_meta

def main():
    X, y, barcodes, products_meta = load_dataset()

    # Save cleaned products index for Recommendation Engine
    products_index_path = os.path.join(BASE_DIR, "ml", "models", "products_index.joblib")
    joblib.dump(products_meta, products_index_path)
    print(f"Saved {len(products_meta)} products to recommendation index at {products_index_path}")

    # Stratified Train/Test Split (80% Train, 20% Holdout Test)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )
    print(f"Train set: {len(y_train)} samples | Test set: {len(y_test)} samples")

    # Define Candidate Pipelines
    pipelines = {
        "Logistic Regression": Pipeline([
            ("imputer", SimpleImputer(strategy="median", add_indicator=True)),
            ("scaler", StandardScaler()),
            ("clf", LogisticRegression(max_iter=2000, class_weight="balanced", random_state=42))
        ]),
        "Random Forest": Pipeline([
            ("imputer", SimpleImputer(strategy="median", add_indicator=True)),
            ("clf", RandomForestClassifier(n_estimators=300, min_samples_leaf=2, class_weight="balanced", random_state=42, n_jobs=-1))
        ]),
        "Extra Trees": Pipeline([
            ("imputer", SimpleImputer(strategy="median", add_indicator=True)),
            ("clf", ExtraTreesClassifier(n_estimators=250, min_samples_leaf=2, class_weight="balanced", random_state=42, n_jobs=-1))
        ]),
        "Gradient Boosting": Pipeline([
            ("imputer", SimpleImputer(strategy="median", add_indicator=True)),
            ("clf", GradientBoostingClassifier(n_estimators=150, max_depth=4, random_state=42))
        ])
    }

    results = []
    best_f1 = -1
    best_model_name = ""
    best_pipeline = None

    print("\n" + "="*70)
    print("BEGINNING COMPREHENSIVE MODEL EVALUATION")
    print("="*70)

    for name, pipe in pipelines.items():
        print(f"\nTraining {name}...")
        pipe.fit(X_train, y_train)
        y_pred = pipe.predict(X_test)

        acc = accuracy_score(y_test, y_pred)
        bal_acc = balanced_accuracy_score(y_test, y_pred)
        prec_macro = precision_score(y_test, y_pred, average="macro", zero_division=0)
        rec_macro = recall_score(y_test, y_pred, average="macro", zero_division=0)
        f1_macro = f1_score(y_test, y_pred, average="macro", zero_division=0)
        f1_weighted = f1_score(y_test, y_pred, average="weighted", zero_division=0)

        results.append({
            "Model": name,
            "Accuracy": acc,
            "Balanced_Accuracy": bal_acc,
            "Precision_Macro": prec_macro,
            "Recall_Macro": rec_macro,
            "F1_Macro": f1_macro,
            "F1_Weighted": f1_weighted
        })

        print(f"[{name}] Acc: {acc:.4f} | Bal Acc: {bal_acc:.4f} | Macro F1: {f1_macro:.4f} | Weighted F1: {f1_weighted:.4f}")
        print(classification_report(y_test, y_pred, labels=[1, 2, 3, 4], zero_division=0))

        if f1_macro > best_f1:
            best_f1 = f1_macro
            best_model_name = name
            best_pipeline = pipe

    # Save summary dataframe
    df_results = pd.DataFrame(results)
    results_csv_path = os.path.join(RESULTS_DIR, "model_comparison_metrics.csv")
    df_results.to_csv(results_csv_path, index=False)
    print(f"\nSaved model comparison table to {results_csv_path}")

    # Generate Confusion Matrix for Best Model
    y_best_pred = best_pipeline.predict(X_test)
    cm = confusion_matrix(y_test, y_best_pred, labels=[1, 2, 3, 4])
    
    plt.figure(figsize=(7, 6))
    sns.heatmap(cm, annot=True, fmt="d", cmap="Greens", xticklabels=["NOVA 1", "NOVA 2", "NOVA 3", "NOVA 4"], yticklabels=["NOVA 1", "NOVA 2", "NOVA 3", "NOVA 4"])
    plt.title(f"Confusion Matrix - {best_model_name} (Test Set)")
    plt.xlabel("Predicted Label")
    plt.ylabel("Ground Truth")
    plt.tight_layout()
    cm_path = os.path.join(RESULTS_DIR, "best_model_confusion_matrix.png")
    plt.savefig(cm_path, dpi=200)
    plt.close()
    print(f"Saved confusion matrix plot to {cm_path}")

    # SHAP TreeExplainer generation
    print("\nComputing SHAP TreeExplainer for best model...")
    # Extract the base tree model and imputed features
    imputer = best_pipeline.named_steps["imputer"]
    clf = best_pipeline.named_steps["clf"]
    
    X_train_imputed = imputer.transform(X_train)
    X_test_imputed = imputer.transform(X_test)

    # Feature names with indicator names if any
    imputed_feature_names = list(FEATURES)
    if hasattr(imputer, "indicator_") and imputer.indicator_ is not None:
        indicator_indices = imputer.indicator_.features_
        for idx in indicator_indices:
            imputed_feature_names.append(f"{FEATURES[idx]}_missing")

    # Fit TreeExplainer on Random Forest or Tree Model
    # Note: shap TreeExplainer works cleanly on RandomForestClassifier for multi-class
    rf_pipe = pipelines["Random Forest"]
    rf_clf = rf_pipe.named_steps["clf"]
    explainer = shap.TreeExplainer(rf_clf)
    sample_background = X_test_imputed[:80]
    shap_values = explainer.shap_values(sample_background)

    # Save SHAP Summary Plot
    plt.figure(figsize=(10, 6))
    if isinstance(shap_values, list): # Multi-class list
        shap.summary_plot(shap_values, sample_background, feature_names=imputed_feature_names, class_names=["NOVA 1", "NOVA 2", "NOVA 3", "NOVA 4"], show=False)
    else:
        shap.summary_plot(shap_values, sample_background, feature_names=imputed_feature_names, show=False)
    plt.title("SHAP Feature Attribution Summary - NOVA Classification")
    plt.tight_layout()
    shap_plot_path = os.path.join(RESULTS_DIR, "shap_summary_plot.png")
    plt.savefig(shap_plot_path, dpi=200)
    plt.close()
    print(f"Saved SHAP summary plot to {shap_plot_path}")

    # Serialize Best Model and Random Forest SHAP Explainer
    final_artifact = {
        "model": best_pipeline,
        "rf_model": rf_pipe,
        "model_name": best_model_name,
        "features": FEATURES,
        "imputed_feature_names": imputed_feature_names,
        "classes": [1, 2, 3, 4],
        "test_metrics": {
            "best_model": best_model_name,
            "macro_f1": float(best_f1),
            "accuracy": float(accuracy_score(y_test, y_best_pred))
        }
    }
    model_save_path = os.path.join(MODEL_DIR, "nova_classifier.joblib")
    joblib.dump(final_artifact, model_save_path)
    print(f"\nSuccessfully serialized production ML artifact to {model_save_path}")

if __name__ == "__main__":
    main()
