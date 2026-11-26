<div align="center">

# NutriScore AI

### Explainable AI-Based Food Intelligence & Nutritional Assessment System

**Scan. Understand. Compare. Choose Better.**

![Status](https://img.shields.io/badge/Status-Academic%20Prototype-2e8b57)
![Python](https://img.shields.io/badge/Python-3.13-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-Frontend-3178C6?logo=typescript&logoColor=white)
![ML](https://img.shields.io/badge/ML-scikit--learn-F7931E?logo=scikitlearn&logoColor=white)
![Database](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite&logoColor=white)
![XAI](https://img.shields.io/badge/Explainability-SHAP-6f42c1)

</div>

> NutriScore AI helps everyday consumers understand packaged food labels through barcode scanning, nutritional screening, machine learning, ingredient analysis and explainable food recommendations.
>
> **Development status:** The original audited build is the shared repository baseline. NutriScore 3.0 is the newer local development version; its features are described separately below until the updated source is merged into this repository. This project is an educational prototype, not a medical device or food-safety certification.

---

## Table of Contents

- [Overview](#overview)
- [Problem Statement](#problem-statement)
- [Project Objectives](#project-objectives)
- [Key Features](#key-features)
- [NutriScore 3.0 Development](#nutriscore-30-development)
- [Understanding Food Scores](#understanding-food-scores)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Machine Learning and Explainable AI](#machine-learning-and-explainable-ai)
- [Datasets and External APIs](#datasets-and-external-apis)
- [Project Structure](#project-structure)
- [Installation and Local Setup](#installation-and-local-setup)
- [API Reference](#api-reference)
- [Testing and Verification](#testing-and-verification)
- [Screenshots and Documentation](#screenshots-and-documentation)
- [Team Collaboration](#team-collaboration)
- [Limitations and Future Scope](#limitations-and-future-scope)
- [References and Attribution](#references-and-attribution)

---

## Overview

NutriScore AI (also called NutriScan AI in some source files) is a full-stack academic project that transforms complex food-label information into accessible nutritional insights. Consumers can look up a packaged food using its barcode, view available nutritional values and ingredients, understand its estimated processing level, compare products and explore alternatives.

The system combines three distinct approaches: machine learning for food-processing classification, rule-based nutritional screening for understandable guidance, and external food databases for product information. The objective is to support informed choices without requiring prior knowledge of nutrition science or artificial intelligence.

## Problem Statement

Food packaging often contains technical terminology, unfamiliar ingredients and nutrition tables that are difficult to interpret. Consumers may struggle to compare similar products, recognize dietary concerns or understand how food processing differs from nutritional quality. Crowdsourced food records may also contain incomplete or inconsistent data.

NutriScore addresses these challenges by bringing food retrieval, label reading, analysis and explanations into a single interface while explicitly communicating data limitations.

## Project Objectives

- Simplify food-label interpretation for ordinary consumers.
- Retrieve packaged food information through barcode scanning and external APIs.
- Analyze available nutrients, ingredients and food processing using appropriate computational methods.
- Explain machine learning predictions through actual SHAP feature contributions.
- Support product comparison and category-relevant alternative discovery.
- Keep missing information distinct from reported zero values and avoid fabricated predictions.
- Build a modular, maintainable full-stack application suitable for academic development and demonstration.

## Key Features

The following capabilities are present in the audited repository baseline; availability depends on installed dependencies, data and server configuration.

| Module | Functionality |
| :--- | :--- |
| Smart Scanner | Manual barcode lookup, camera-based barcode scanning and food-label image upload. |
| Product Retrieval | Retrieves product name, brand, nutrition and available ingredient data from Open Food Facts. |
| Nutritional Screening | Rule-based interpretation of available nutrient concentrations. |
| Processing Classification | Predicts NOVA groups 1–4 using a trained Gradient Boosting model. |
| Explainable AI | SHAP-based feature attribution for model predictions. |
| Ingredient Intelligence | Parses ingredient text and identifies selected processing-related markers. |
| OCR | Extracts text from food-label images using OpenCV and Tesseract. |
| Food Comparison | Compares available product nutrition information. |
| Alternative Search | Suggests comparable food products using the existing recommendation engine. |
| Contextual Assistant | Rule-based answers to product-related questions; not a general-purpose LLM. |
| User Accounts | Registration, authentication, profile and local development recovery flows. |
| History and Saved Products | Browser-local scan history and bookmarks. |
| Administration | Administrative views; some analytics remain demonstration data. |

## NutriScore 3.0 Development

The 3.0 local development build preserves the existing trained model, scanner and account system while introducing a consumer-first product report. These enhancements are **not part of the original shared baseline until the 3.0 source is uploaded**.

| Enhancement | Description |
| :--- | :--- |
| Consumer Dashboard | Backend reachability check, local scan counts and simpler navigation. |
| Food Summary | Short, product-aware explanation of available findings. |
| Nutrition at a Glance | Prominent nutrient concentrations and separate solid-food and beverage thresholds. |
| A–E Nutrition Grade | Displays the Open Food Facts grade with algorithm-version information when available. |
| Food Processing Education | Plain-language NOVA names and examples; source classifications and model estimates distinguished. |
| Benefits and Concerns | Highlights available protein, fibre, micronutrients and nutrient-related considerations. |
| Dietary Suitability | Conditional guidance for children, pregnancy, allergies, blood sugar, cholesterol and blood pressure. |
| Ingredient Knowledge Base | Recognizes common food ingredients, Indian aliases and selected additive codes. |
| Serving Calculator | Estimates nutrient quantities for a selected portion using available label data. |
| Preparation Tips | General, category-aware guidance, such as thoroughly cooking eggs. |
| Advanced AI View | Technical predictions, probabilities and actual SHAP contributions. |
| Transparency | Identifies unavailable data and distinguishes food-category education from barcode-specific facts. |

The category engine covers 21 broad food groups, including eggs, dairy, grains, pulses, fruits, vegetables, chocolate, biscuits, chips, noodles, drinks, fish, meat, nuts and oils. It uses conservative rules, not a comprehensive clinical database. Detailed new guidance is primarily in English, with partial Hindi and Marathi support.

### Illustrative food reports

| Food category | Possible insights when supported by data |
| :--- | :--- |
| Eggs | Protein information, cooking precautions and egg-allergy warnings. |
| High-sugar chocolate | Sugar and saturated-fat considerations, portion guidance and possible caffeine considerations. |
| High-sodium chips | Sodium-related dietary guidance and lower-sodium alternative search. |
| Oats | Available fibre information and preparation suggestions. |

No blanket safety verdict is generated for pregnancy, children or individuals with medical conditions. A missing allergen declaration does not establish that a food is allergen-free.

## Understanding Food Scores

### Nutritional quality: Nutri-Score A–E

![A](https://img.shields.io/badge/A-Very%20favorable-038141) ![B](https://img.shields.io/badge/B-Favorable-85bb2f) ![C](https://img.shields.io/badge/C-Intermediate-fecb02) ![D](https://img.shields.io/badge/D-Less%20favorable-ee8100) ![E](https://img.shields.io/badge/E-Least%20favorable-e63e11)

Nutri-Score describes the nutritional profile of a product and can help compare similar foods. The 3.0 interface retrieves available grades from Open Food Facts; a complete independent implementation of the updated 2023 algorithm is not included. Unavailable grades remain unavailable.

### Food processing: NOVA 1–4

| Group | Consumer-friendly meaning | Examples |
| :--- | :--- | :--- |
| NOVA 1 | Unprocessed or minimally processed food | Fruit, vegetables, eggs, plain milk |
| NOVA 2 | Processed culinary ingredients | Oil, salt, sugar, butter |
| NOVA 3 | Processed food | Traditional bread, cheese, salted canned vegetables |
| NOVA 4 | Ultra-processed food | Many industrially formulated snacks, soft drinks and instant noodles |

Processing level is not the same as nutritional quality. The nutrient-based ML model estimates processing and cannot establish NOVA classification definitively without ingredient and manufacturing information. Examples are illustrative, not automatic classifications of every food in a category.

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Routing and HTTP | React Router, Axios |
| Barcode scanning | ZXing, browser camera APIs |
| Backend | Python, FastAPI, Uvicorn, Pydantic |
| Database | SQLite for local development, SQLAlchemy ORM, Alembic migrations |
| Authentication | Token-based authentication and password hashing |
| Machine learning | scikit-learn, NumPy, pandas, joblib |
| Explainable AI | SHAP |
| OCR and image processing | Tesseract, pytesseract, OpenCV |
| Testing | pytest, Vitest, TypeScript compiler |
| Version control | Git and GitHub |

## System Architecture

NutriScore follows a modular client–server architecture. A React frontend calls a FastAPI backend that coordinates external product retrieval, local persistence and food-analysis modules. The 3.0 consumer guidance layer additionally runs in the frontend. The following diagram shows the main logical components, not independently deployed microservices.

```mermaid
flowchart TD
    User[Consumer] --> UI[React and TypeScript Frontend]
    UI --> Scanner[Barcode and Label Scanner]
    UI --> Report[Product Analysis and Comparison]
    UI --> Local[(Local History and Bookmarks)]
    Scanner --> API[FastAPI REST API]
    Report --> API
    API --> Auth[Authentication and User Services]
    API --> Product[Product Retrieval Service]
    Auth --> DB[(SQLite Database)]
    Product --> DB
    Product --> OFF[Open Food Facts API]
    API --> ML[NOVA Classifier]
    ML --> SHAP[SHAP Explanations]
    API --> Risk[Nutrient Screening]
    API --> Ingredient[Ingredient Intelligence]
    API --> OCR[OpenCV and Tesseract OCR]
    API --> Rec[Alternative Search]
    API --> Assistant[Contextual Assistant]
    API --> Report
    Report --> Guidance[3.0 Consumer Guidance Layer]
```

### End-to-end workflow

1. The consumer enters a barcode or scans it with the camera.
2. The frontend requests the product from the backend.
3. The product service checks local data and queries Open Food Facts when needed.
4. Available nutritional values and ingredients are mapped to the application's data model.
5. Nutrient screening, processing prediction and explainability modules analyze available inputs.
6. The interface displays available results and service errors without treating missing data as verified facts.
7. The consumer can compare products, explore alternatives or save a product. In 3.0, additional guidance explains benefits, concerns and serving quantities.

## Machine Learning and Explainable AI

### Model development

- **Learning task:** Supervised multiclass classification of NOVA processing groups 1–4.
- **Dataset:** Open Food Facts India data; project documentation reports 25,504 original records and 7,301 labelled records after selection.
- **Train/test split:** Stratified 80/20 split with `random_state=42`.
- **Features:** Energy (kcal), protein, carbohydrates, fat, sugars, saturated fat, fibre and sodium (converted to grams for the model).
- **Preprocessing:** Median imputation with missing indicators in scikit-learn pipelines; scaling is included in the Logistic Regression pipeline.
- **Model persistence:** Trained classifier and product index stored as joblib artifacts.

### Recorded model comparison

The following metrics are taken from the bundled `model_comparison_metrics.csv`. They represent the existing 1,461-sample holdout evaluation, not newly trained results for version 3.0.

| Algorithm | Accuracy | Balanced accuracy | Macro F1 | Weighted F1 |
| :--- | ---: | ---: | ---: | ---: |
| Logistic Regression | 45.04% | 52.61% | 0.4060 | 0.4756 |
| Random Forest | 70.09% | 67.62% | 0.6066 | 0.7159 |
| Extra Trees | 67.56% | **68.12%** | 0.5980 | 0.6986 |
| Gradient Boosting (selected) | **74.61%** | 57.52% | **0.6332** | **0.7207** |

Gradient Boosting has the highest recorded overall accuracy and macro F1 in this comparison. Extra Trees has higher balanced accuracy, highlighting differences in performance across classes. These results are not evidence of medical accuracy or generalization to every packaged food.

<details>
<summary><b>View confusion matrix and SHAP summary</b></summary>

### Confusion matrix

![Model confusion matrix](backend/ml/results/best_model_confusion_matrix.png)

### SHAP summary plot

![SHAP summary plot](backend/ml/results/shap_summary_plot.png)

</details>

### Explainability

SHAP (SHapley Additive exPlanations) describes how input features contribute to the model output. Feature contributions explain the classifier's behavior, not causal effects on health. The saved model predicts processing group, not the probability of diabetes, heart disease or other medical conditions.

## Datasets and External APIs

| Source | Purpose |
| :--- | :--- |
| [Open Food Facts](https://world.openfoodfacts.org/) | Barcode retrieval and primary ML dataset. |
| [Open Food Facts API](https://openfoodfacts.github.io/documentation/) | Product details, ingredients, available nutrients and grades. |
| [USDA FoodData Central](https://fdc.nal.usda.gov/) | Supplementary research datasets included in the project; no new live USDA barcode integration in 3.0. |
| Local SQLite cache | Stores product and account information for local development. |

Open Food Facts is crowdsourced. Values can be missing, outdated or inaccurate. Check the physical package for current ingredients, allergens and quantities. Retain the original data attribution and review applicable database, image and redistribution terms.

## Project Structure

```text
NutriScore/
├── backend/
│   ├── app/
│   │   ├── api/v1/routers/    # Auth, users, products and ML routes
│   │   ├── core/              # Configuration, database and security
│   │   ├── models/            # SQLAlchemy models
│   │   ├── schemas/           # API validation and response models
│   │   ├── services/          # Product and authentication services
│   │   └── main.py            # FastAPI entry point
│   ├── alembic/               # Database migrations
│   ├── ml/
│   │   ├── models/            # Trained joblib artifacts
│   │   ├── results/           # Metrics and evaluation plots
│   │   ├── train_pipeline.py
│   │   ├── risk_screening.py
│   │   ├── ingredient_intelligence.py
│   │   ├── recommendation_engine.py
│   │   ├── assistant_engine.py
│   │   └── ocr_engine.py
│   ├── tests/
│   ├── .env.example
│   └── requirements*.txt
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   ├── package.json
│   └── package-lock.json
├── datasets/                  # Research datasets and reports
├── docs/                      # Project design and API documentation
├── AUDIT_REPORT.md
├── .gitignore
└── README.md
```

The 3.0 development build also adds the food guidance/report components under `frontend/src/features/`, targeted check scripts, and `UPGRADE_2.0.md` / `UPGRADE_3.0.md`.

## Installation and Local Setup

### Prerequisites

- Python 3.13 recommended.
- Node.js 24 or newer and npm.
- Git and a code editor such as Visual Studio Code.
- Tesseract OCR executable installed and added to PATH for actual label extraction.
- Internet connection for uncached external product lookups.

### 1. Clone the repository

```powershell
git clone https://github.com/madhavkadam620-mrk/NutriScore.git
cd NutriScore
```

If using a downloaded ZIP instead, extract it and open the **inner NutriScore folder** containing `backend` and `frontend`.

### 2. Start the backend (Terminal 1 — Windows PowerShell)

```powershell
cd backend
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt -r requirements-ml.txt -r requirements-dev.txt
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

If the Windows `py` launcher is unavailable, check `python --version` and use `python -m venv .venv` with Python 3.13. The commands above use the virtual environment's interpreter directly, avoiding activation-policy issues.

Keep the backend terminal running.

### 3. Start the frontend (Terminal 2)

Open a second terminal from the main project folder:

```powershell
cd frontend
npm ci
npm run dev
```

### 4. Open the application

| Service | Local address |
| :--- | :--- |
| Frontend | http://localhost:5173 |
| Backend health | http://127.0.0.1:8000/health |
| Swagger API documentation | http://127.0.0.1:8000/api/v1/docs |

Use the actual frontend URL printed by Vite if the default port is occupied. Register a development account; email verification and password recovery use local development flows, not configured email delivery. The database is created locally and does not include previous users.

### 5. Run again after initial setup

Backend, from the main project folder:

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Frontend, in a separate terminal from the main project folder:

```powershell
cd frontend
npm run dev
```

### Configuration and security

Use `backend/.env.example` as a configuration reference. Never commit real API keys, production secrets, personal health information, local databases, virtual environments or `node_modules`. Change default development credentials and perform a security review before any deployment. Do not expose these local development servers to the public internet.

## API Reference

Base path: `/api/v1`. Consult Swagger for request bodies, authentication requirements and response schemas.

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| POST | `/auth/register` | Register an account |
| POST | `/auth/login` | Authenticate |
| POST | `/auth/refresh` | Refresh authentication |
| GET | `/auth/me` | Current account |
| GET | `/products/{barcode}` | Retrieve a food product |
| POST | `/ml/predict` | NOVA processing prediction |
| GET | `/ml/model-comparison` | Recorded model metrics |
| POST | `/ml/risk-screening` | Nutrient screening |
| POST | `/ml/ingredient-intelligence` | Ingredient analysis |
| GET | `/ml/alternatives/{barcode}` | Product alternatives |
| POST | `/ml/ocr-scan` | Image-based text extraction |
| POST | `/ml/assistant-query` | Contextual food question answering |

## Testing and Verification

Run tests from separate project subdirectories after installing dependencies:

```powershell
# Backend, from backend/
.\.venv\Scripts\python.exe -m pytest -v
```

```powershell
# Frontend, from frontend/
npm run typecheck
npm test
npm run build
```

The audited build reports targeted regression and migration checks. The 3.0 development report records 11/11 frontend targeted checks and 4/4 backend targeted checks, a successful TypeScript check, and Python syntax compilation. Full production build, API integration and live browser end-to-end verification were not completed in the recorded 3.0 test environment. These are historical test results, not a guarantee of current functionality.

After upgrading to 3.0, additional targeted scripts are available:

```powershell
# from frontend/
node scripts/check-consumer.cjs
# from backend/ in a separate terminal
.\.venv\Scripts\python.exe scripts/check_consumer.py
```

## Screenshots and Documentation

The project includes technical documentation and model evaluation plots. Actual website screenshots can be added to a `screenshots/` folder in a later commit.

<!-- After uploading actual screenshots to the repository, uncomment and adjust the paths:

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Barcode Scanner
![Scanner](screenshots/scanner.png)

### Food Analysis Report
![Food report](screenshots/food-analysis.png)

### Advanced AI
![Advanced AI](screenshots/advanced-ai.png)

-->

| Document | Description |
| :--- | :--- |
| [Project architecture](docs/PROJECT_ARCHITECTURE.md) | Original system design |
| [API documentation](docs/API_DOCUMENTATION.md) | API design reference |
| [Database schema](docs/DATABASE_SCHEMA.md) | Database design |
| [Authentication and security](docs/AUTHENTICATION_AND_SECURITY.md) | Security architecture |
| [Datasets and APIs](docs/DATASETS_AND_APIS.md) | Data source and integration reference |
| [ML experimentation plan](docs/ML_EXPERIMENTATION_PLAN.md) | ML development methodology |
| [Testing strategy](docs/TESTING_STRATEGY.md) | Quality assurance plan |
| [Audit report](AUDIT_REPORT.md) | Existing audit and verification limitations |

Some design documents describe planned capabilities rather than completed implementations. The 3.0 archive contains its own upgrade notes.

## Team Collaboration

NutriScore is an academic team project. Team members should work on separate feature branches and open pull requests for review before merging into `main`.

```powershell
git switch main
git pull origin main
git switch -c feature/your-task
# Make changes and review them
git add <changed-file>
git commit -m "Describe the change"
git push -u origin feature/your-task
```

Suggested responsibility areas: frontend and accessibility, backend and database, machine learning and OCR, testing and documentation. Assign actual team members and roles before publishing a responsibility matrix.

## Limitations and Future Scope

### Current limitations

- Crowdsourced nutrition and ingredient data may be incomplete.
- The ML classifier is an estimate of processing, not a medical risk predictor.
- Version 3.0 displays upstream A–E grades rather than computing the complete updated algorithm independently.
- Dietary guidance requires professional review before public release.
- Real email delivery, synchronized history/bookmarks and complete administrative analytics are not implemented.
- Detailed new multilingual guidance, production security review and full end-to-end validation remain incomplete.
- OCR may require manual verification and does not automatically correct the product database.

### Future development

- Independent and validated 2023 nutritional grading engine.
- Broader ingredient and additive knowledge base, including Indian products.
- Additional verified food-data integrations and better missing-data workflows.
- Full English, Hindi and Marathi explanations, including voice accessibility.
- User-controlled private dietary profiles and optional intake tracking.
- Improved category-specific recommendations and explainability validation.
- Security hardening, dependency review, accessibility and production deployment.

## References and Attribution

- [Open Food Facts — database and data access](https://world.openfoodfacts.org/data)
- [Open Food Facts — terms of use](https://world.openfoodfacts.org/terms-of-use)
- [Santé publique France — Nutri-Score](https://www.santepubliquefrance.fr/en/Nutri-Score)
- [WHO — Healthy diet](https://www.who.int/news-room/fact-sheets/detail/healthy-diet)
- [UK front-of-pack nutrition labelling guidance](https://assets.publishing.service.gov.uk/media/5a80cd03ed915d74e33fc7c5/FoP_Nutrition_labelling_UK_guidance.pdf)
- [CDC — Foods and drinks to avoid or limit for infants and toddlers](https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/foods-and-drinks-to-avoid-or-limit.html)
- [CDC — Safer food choices during pregnancy](https://www.cdc.gov/food-safety/foods/pregnant-women.html)
- [NHS — Foods to avoid in pregnancy](https://www.nhs.uk/pregnancy/keeping-well/foods-to-avoid/)
- [FDA — Food allergy label guidance](https://www.fda.gov/consumers/consumer-updates/have-food-allergies-read-label)
- [SHAP documentation](https://shap.readthedocs.io/)
- [scikit-learn documentation](https://scikit-learn.org/stable/)

Open Food Facts data and product images remain subject to their respective terms. Preserve upstream attribution and review redistribution requirements before publishing datasets. No project-wide open-source license is asserted by this README; the team should choose a license only after confirming rights to the code and other assets.

---

<div align="center">

**NutriScore AI — Making Food Intelligence Accessible to Everyone**

Academic project · Software Architecture · Artificial Intelligence & Machine Learning

</div>
