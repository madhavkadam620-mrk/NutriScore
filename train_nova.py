import csv
import json
import os
import joblib
import numpy as np

from sklearn.model_selection import train_test_split
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    balanced_accuracy_score,
    classification_report,
    confusion_matrix
)

DATA_PATH = "datasets/raw/open_food_facts_india_raw.csv"
MODEL_DIR = "backend/ml/models"

os.makedirs(MODEL_DIR, exist_ok=True)

features = [
    "energy-kcal",
    "proteins",
    "carbohydrates",
    "fat",
    "sugars",
    "saturated-fat",
    "fiber",
    "sodium"
]

X = []
y = []
seen_codes = set()

def extract_features(raw):
    try:
        data = json.loads(raw or "[]")
    except (json.JSONDecodeError, TypeError):
        return {}

    result = {}

    for item in data:
        name = item.get("name")

        if name not in features:
            continue

        value = item.get("100g")

        if value is None:
            continue

        try:
            value = float(value)
        except (ValueError, TypeError):
            continue

        unit = str(item.get("unit") or "").lower()

        if unit == "mg":
            value /= 1000
        elif name == "energy-kcal" and unit != "kcal":
            continue
        elif name != "energy-kcal" and unit != "g":
            continue

        if not np.isfinite(value) or value < 0:
            continue

        if name != "energy-kcal" and value > 100:
            continue

        if name == "energy-kcal" and value > 1000:
            continue

        if name not in result:
            result[name] = value

    return result


with open(DATA_PATH, encoding="utf-8-sig", newline="") as file:
    reader = csv.DictReader(file)

    for row in reader:
        code = (row.get("code") or "").strip()
        label = (row.get("nova_group") or "").strip()

        if not code or code in seen_codes:
            continue

        if label not in ("1", "2", "3", "4"):
            continue

        seen_codes.add(code)

        values = extract_features(row.get("nutriments"))

        X.append([values.get(feature, np.nan) for feature in features])
        y.append(int(label))


X = np.array(X, dtype=float)
y = np.array(y, dtype=int)

print("\nDATASET READY")
print("Products:", len(y))
print("Features:", len(features))

unique, counts = np.unique(y, return_counts=True)
print("Class distribution:", dict(zip(unique, counts)))

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

models = {
    "Logistic Regression": Pipeline([
        ("imputer", SimpleImputer(strategy="median", add_indicator=True)),
        ("scaler", StandardScaler()),
        ("classifier", LogisticRegression(
            max_iter=2000,
            class_weight="balanced",
            random_state=42
        ))
    ]),

    "Random Forest": Pipeline([
        ("imputer", SimpleImputer(strategy="median", add_indicator=True)),
        ("classifier", RandomForestClassifier(
            n_estimators=300,
            class_weight="balanced",
            random_state=42,
            n_jobs=-1,
            min_samples_leaf=2
        ))
    ])
}

best_model = None
best_score = -1
best_name = ""

for name, model in models.items():

    print("\n" + "=" * 50)
    print("TRAINING:", name)

    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    accuracy = accuracy_score(y_test, predictions)
    macro_f1 = f1_score(y_test, predictions, average="macro")
    balanced = balanced_accuracy_score(y_test, predictions)

    print("Accuracy:", round(accuracy, 4))
    print("Macro F1:", round(macro_f1, 4))
    print("Balanced Accuracy:", round(balanced, 4))

    print("\nCLASSIFICATION REPORT")
    print(classification_report(
        y_test,
        predictions,
        labels=[1, 2, 3, 4],
        zero_division=0
    ))

    print("CONFUSION MATRIX")
    print(confusion_matrix(y_test, predictions, labels=[1, 2, 3, 4]))

    if macro_f1 > best_score:
        best_score = macro_f1
        best_model = model
        best_name = name

model_path = os.path.join(MODEL_DIR, "nova_classifier.joblib")

joblib.dump({
    "model": best_model,
    "features": features,
    "model_name": best_name,
    "classes": [1, 2, 3, 4]
}, model_path)

print("\n" + "=" * 50)
print("TRAINING COMPLETED")
print("Best model:", best_name)
print("Best Macro F1:", round(best_score, 4))
print("Saved:", model_path)