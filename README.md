# NutriScan AI - Academic Food Intelligence Platform

NutriScan AI is an explainable machine learning and computer vision framework for packaged food ingredient analysis, nutritional risk classification, and intelligent product recommendation.

---

## 1. System Architecture

```mermaid
flowchart TD
    subgraph UI ["Frontend (React 18 + Vite + Tailwind CSS)"]
        Scanner["Scanner / Camera / ZXing / OCR"]
        Analysis["Analysis Dashboard (Live Food Intel)"]
        AssistantUI["NutriScan Contextual Assistant"]
        Alts["Intelligent Alternatives Explorer"]
    end

    subgraph Backend ["FastAPI Microservice Engine"]
        Router["/api/v1 (Auth, Products, ML, OCR)"]
        OFFClient["Open Food Facts v2 API Client"]
        LocalDB[(SQLite / PostgreSQL Schema)]
    end

    subgraph MLEngine ["Machine Learning & Intelligence Engine"]
        NOVA["NOVA Classifier (Gradient Boosting Pipeline)"]
        SHAPEngine["SHAP Feature Attribution (model-agnostic)"]
        RiskEngine["Nutritional Screening (WHO/UK FSA)"]
        NLP["Ingredient Intelligence & UPF Classifier"]
        RecEngine["Healthier Alternatives Search"]
        OCREngine["OpenCV & Tesseract OCR Pipeline"]
        Assistant["Rule-Based Contextual Assistant Engine"]
    end

    Scanner -->|Barcode / Image| Router
    Analysis --> Router
    AssistantUI --> Router
    Alts --> Router

    Router --> OFFClient
    Router --> LocalDB
    Router --> NOVA
    Router --> SHAPEngine
    Router --> RiskEngine
    Router --> NLP
    Router --> RecEngine
    Router --> OCREngine
    Router --> Assistant
```

---

## 2. Machine Learning Methodology & Performance

- **Target:** NOVA Processing Classification (Groups 1, 2, 3, and 4).
- **Dataset:** Open Food Facts India Dataset (25,504 records, 7,301 verified labelled records).
- **Data Splitting:** Stratified 80/20 train-test split (`random_state=42`).
- **Feature Set:** `energy-kcal`, `proteins`, `carbohydrates`, `fat`, `sugars`, `saturated-fat`, `fiber`, `sodium` (converted to grams).
- **Leakage Prevention:** `SimpleImputer` (median with missing indicator) and scaling fitted exclusively on training sets within scikit-learn `Pipeline`.

### Actual Benchmark Results on Untouched Holdout Test Set (1,461 samples)

| Model | Accuracy | Balanced Accuracy | Macro F1 | Weighted F1 |
| :--- | :---: | :---: | :---: | :---: |
| **Logistic Regression (Baseline)** | 45.04% | 52.61% | 0.4060 | 0.4756 |
| **Random Forest (Comparator)** | 70.09% | 67.62% | 0.6066 | 0.7159 |
| **Extra Trees** | 67.56% | 68.12% | 0.5980 | 0.6986 |
| **Gradient Boosting (Primary)** | 74.61% | 57.52% | 0.6332 | 0.7207 |

---

## 3. Getting Started & Running Locally

### Backend Setup & Execution
```bash
cd backend
python -m pip install -r requirements.txt -r requirements-ml.txt -r requirements-dev.txt
# Run database migrations
alembic upgrade head

# Start FastAPI development server on port 8000
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### Frontend Setup & Execution
```bash
cd frontend
# Install dependencies
npm ci

# Start Vite development server
npm run dev
```

### Running Test Suites
```bash
# Backend pytest suite (integration & unit tests)
cd backend
python -m pytest -v

# Frontend test suite (unit tests) & build verification
cd frontend
npx tsc --noEmit
npx vitest run
npm run build
```

### Local prerequisites and limitations

Use Python 3.13 and Node.js 24 or later (ZXing dependency requires Node 24). Install the Tesseract OCR executable separately and add it to PATH. Open http://localhost:5173 after starting both servers. The default database is created locally; original accounts are not included. Open Food Facts lookups require internet for uncached products. Local email verification and password reset use development tokens, not email delivery; do not expose the development server publicly. Admin analytics and some dashboard cards remain labeled demo data. History and bookmarks are browser-local, per account. See AUDIT_REPORT.md for verification status.
