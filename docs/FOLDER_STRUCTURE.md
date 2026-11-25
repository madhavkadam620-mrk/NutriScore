# NutriScan AI – Complete Folder Structure

> A fully annotated reference of every directory and file in the NutriScan AI monorepo.
> This document serves as the canonical map for onboarding, code navigation, and architecture review.

---

## 1. Root Project Structure

The root of the repository is a monorepo that houses the frontend SPA, backend API, ML pipeline, infrastructure configs, and documentation under one version-controlled root.

```
nutriscan-ai/
├── frontend/               # React 18 + Vite + TypeScript single-page application
├── backend/                # FastAPI Python REST API and business logic
├── ml/                     # Standalone ML pipeline: training, evaluation, experiments
├── docs/                   # Architecture docs, API specs, and design decisions
├── docker/                 # Per-service Dockerfile overrides and build contexts
├── nginx/                  # Nginx reverse-proxy configuration for production
├── .env.example            # Template listing every required environment variable
├── .gitignore              # Root-level git ignore (node_modules, __pycache__, .env, etc.)
├── docker-compose.yml      # Orchestrates all services: frontend, backend, db, redis, nginx
├── docker-compose.dev.yml  # Dev override: hot-reload mounts, debug ports exposed
└── README.md               # Project overview, quickstart, and contribution guide
```

### Root-level file notes

| File | Purpose |
|------|---------|
| `.env.example` | Copy to `.env` and fill in secrets. Contains DB URL, Redis URL, JWT secret, OpenFoodFacts API key, ML model paths, etc. Never committed with real values. |
| `docker-compose.yml` | Production-grade compose file. Defines `frontend`, `backend`, `postgres`, `redis`, and `nginx` services with health checks and restart policies. |
| `docker-compose.dev.yml` | Extends the base compose with volume mounts for live-reload and sets `NODE_ENV=development` / `DEBUG=true`. Run with `docker compose -f docker-compose.yml -f docker-compose.dev.yml up`. |
| `README.md` | The first document any contributor reads. Contains badges, feature list, architecture diagram link, local setup steps, and links to this doc. |

---

## 2. Frontend Structure

The frontend is a fully client-side SPA built with **React 18**, **Vite**, **TypeScript**, and **Tailwind CSS**. It consumes the FastAPI backend over REST and renders a rich nutrition-analysis UI including barcode scanning, OCR upload, SHAP charts, and an AI chat assistant.

```
frontend/
├── public/
│   ├── favicon.ico              # Browser tab icon (NutriScan logo)
│   ├── logo192.png              # PWA icon – 192 × 192
│   ├── logo512.png              # PWA icon – 512 × 512
│   ├── manifest.json            # Web App Manifest for installable PWA
│   └── robots.txt               # Search-engine crawler directives
│
├── src/
│   │
│   ├── assets/                  # Static assets imported directly by components
│   │   ├── images/              # Hero images, product placeholders, background art
│   │   ├── icons/               # Custom SVG icons not covered by an icon library
│   │   └── fonts/               # Self-hosted web fonts (woff2) for offline support
│   │
│   ├── components/
│   │   │
│   │   ├── ui/                  # Primitive, reusable, design-system components
│   │   │   ├── Button.tsx           # Primary / secondary / ghost / icon button with loading state
│   │   │   ├── Input.tsx            # Controlled text input with label, helper text, and error state
│   │   │   ├── Card.tsx             # Surface container with optional header, body, footer slots
│   │   │   ├── Badge.tsx            # Colour-coded label chip (e.g. Nutri-Score A–E grades)
│   │   │   ├── Modal.tsx            # Accessible focus-trapped dialog with backdrop dismiss
│   │   │   ├── Toast.tsx            # Transient notification (success / error / info / warning)
│   │   │   ├── Tooltip.tsx          # Hover / focus tooltip with configurable placement
│   │   │   ├── Alert.tsx            # Inline contextual message banner
│   │   │   ├── Dropdown.tsx         # Accessible select / menu with keyboard navigation
│   │   │   ├── Table.tsx            # Sortable, paginated data table with sticky header
│   │   │   ├── Skeleton.tsx         # Content-shape loading placeholder (shimmer animation)
│   │   │   ├── EmptyState.tsx       # Illustrated zero-results / no-data placeholder
│   │   │   ├── ErrorState.tsx       # Error boundary fallback UI with retry action
│   │   │   ├── ProgressBar.tsx      # Animated progress indicator (linear and circular variants)
│   │   │   ├── Tabs.tsx             # Accessible tab strip with panel switching
│   │   │   ├── Avatar.tsx           # User avatar with initials fallback and status dot
│   │   │   └── Spinner.tsx          # CSS-animated loading spinner (multiple sizes)
│   │   │
│   │   ├── layout/              # App-wide structural layout components
│   │   │   ├── AppLayout.tsx        # Authenticated shell: Sidebar + Header + main outlet
│   │   │   ├── AuthLayout.tsx       # Centred card layout for login / register pages
│   │   │   ├── PublicLayout.tsx     # Marketing layout with public Header and Footer
│   │   │   ├── Sidebar.tsx          # Collapsible left nav with icon + label links
│   │   │   ├── Header.tsx           # Top bar: breadcrumb, search, notifications, user menu
│   │   │   ├── Footer.tsx           # Public page footer with links and copyright
│   │   │   ├── MobileSidebar.tsx    # Slide-over drawer nav for small viewports
│   │   │   └── Breadcrumb.tsx       # Dynamic route-aware breadcrumb trail
│   │   │
│   │   └── features/            # Domain-specific composite components
│   │       │
│   │       ├── NutritionCard.tsx        # Summary card: Nutri-Score grade, macro bars, traffic-light
│   │       ├── NutritionChart.tsx       # Recharts bar chart of per-100 g nutrient values
│   │       ├── IngredientBadge.tsx      # Colour-coded chip for a single ingredient (risk level)
│   │       ├── AdditivePanel.tsx        # Expandable panel listing E-numbers with risk descriptions
│   │       ├── AllergenBadge.tsx        # Bold highlighted badge for EU 14 major allergens
│   │       │
│   │       ├── SHAPChart.tsx            # Horizontal waterfall chart of SHAP feature contributions
│   │       ├── FeatureImportanceChart.tsx # Bar chart of global model feature importances
│   │       ├── ConfusionMatrix.tsx      # Colour-heat confusion matrix for classification results
│   │       ├── ROCCurve.tsx             # ROC / AUC curve rendered with Recharts LineChart
│   │       ├── ModelMetricsTable.tsx    # Table comparing accuracy, F1, precision, recall per model
│   │       │
│   │       ├── ComparisonTable.tsx      # Side-by-side nutrient comparison of two or more products
│   │       ├── RadarChart.tsx           # Recharts RadarChart for multi-dimensional nutrient profile
│   │       │
│   │       ├── WorkflowVisualizer.tsx   # Animated step-by-step diagram of the ML inference pipeline
│   │       ├── ExpertSystemPanel.tsx    # Rule-based flags: sugar threshold, saturated-fat warning, etc.
│   │       ├── ClusterChart.tsx         # 2-D PCA scatter plot coloured by cluster label
│   │       │
│   │       ├── RecommendationCard.tsx   # Product recommendation card with match-score badge
│   │       ├── ProductCard.tsx          # Compact product tile for grid / list views
│   │       │
│   │       ├── ScannerCamera.tsx        # MediaDevices camera feed component for live barcode capture
│   │       ├── BarcodeScanner.tsx       # ZXing/QuaggaJS wrapper that emits decoded barcode strings
│   │       ├── OCRUploader.tsx          # Drag-and-drop / file-picker that sends image to OCR API
│   │       │
│   │       ├── ChatMessage.tsx          # Single chat bubble (user or assistant) with markdown render
│   │       ├── ChatInput.tsx            # Textarea + send button with auto-resize and emoji support
│   │       └── ActivityChart.tsx        # Timeline area chart of user scan activity over time
│   │
│   ├── config/                  # App-wide configuration and constants
│   │   ├── routes.ts                # Typed route path constants and helper builders
│   │   ├── api.config.ts            # Axios instance setup: base URL, interceptors, timeout
│   │   ├── constants.ts             # Magic numbers: pagination size, score thresholds, etc.
│   │   └── design-tokens.ts         # JS-side design tokens mirroring Tailwind theme values
│   │
│   ├── context/                 # React context providers (global shared state)
│   │   ├── AuthContext.tsx          # Current user, JWT token, login/logout/refresh actions
│   │   ├── AppContext.tsx           # App-wide UI state: sidebar open, active product, notifications
│   │   └── ThemeContext.tsx         # Dark / light mode preference, persisted to localStorage
│   │
│   ├── hooks/                   # Custom React hooks (encapsulate data-fetching and UI logic)
│   │   ├── useAuth.ts               # Reads AuthContext; exposes user, isLoggedIn, login, logout
│   │   ├── useProduct.ts            # Fetch, cache, and invalidate a single product by ID or barcode
│   │   ├── useScanner.ts            # Manages camera permissions, scanner state, decoded barcode
│   │   ├── useNutrition.ts          # Fetches nutrition profile; derives traffic-light flags
│   │   ├── useIngredients.ts        # Parses and fetches ingredient risk data for a product
│   │   ├── useClassification.ts     # Calls classification API; returns label + confidence
│   │   ├── useSHAP.ts               # Fetches SHAP explanation payload for a prediction
│   │   ├── useComparison.ts         # Manages comparison basket (add/remove/clear products)
│   │   ├── useRecommendations.ts    # Fetches personalised healthier alternatives
│   │   ├── useChat.ts               # WebSocket / REST chat session: message list, send, clear
│   │   ├── useDashboard.ts          # Aggregates dashboard KPIs: scan count, avg score, top categories
│   │   ├── useHistory.ts            # Paginated user scan history with date-range filter
│   │   ├── useSaved.ts              # User's saved / bookmarked products CRUD
│   │   ├── useAdmin.ts              # Admin-only: user list, product list, ML monitor data
│   │   ├── useMLExperiments.ts      # Fetches experiment run metadata and metric comparisons
│   │   ├── useDebounce.ts           # Debounces a rapidly-changing value (e.g. search input)
│   │   ├── useLocalStorage.ts       # Type-safe wrapper around localStorage with JSON serialisation
│   │   └── useBreakpoint.ts         # Returns current Tailwind breakpoint key (sm/md/lg/xl/2xl)
│   │
│   ├── pages/                   # Route-level page components (lazy-loaded via React Router)
│   │   │
│   │   ├── public/              # Unauthenticated / marketing pages
│   │   │   ├── LandingPage.tsx          # Hero, features overview, CTA – the app's front door
│   │   │   ├── AboutPage.tsx            # Project background, team, and open-source links
│   │   │   ├── FeaturesPage.tsx         # Detailed feature explanations with screenshots
│   │   │   ├── LoginPage.tsx            # Email/password login form with OAuth buttons
│   │   │   ├── RegisterPage.tsx         # Sign-up form with inline validation
│   │   │   ├── ForgotPasswordPage.tsx   # Email field that triggers password-reset email
│   │   │   ├── ResetPasswordPage.tsx    # Token-validated new-password form
│   │   │   └── EmailVerificationPage.tsx # Handles verify-email token from URL param
│   │   │
│   │   ├── app/                 # Authenticated user-facing application pages
│   │   │   ├── DashboardPage.tsx        # Overview: recent scans, stats, quick actions
│   │   │   ├── ScannerPage.tsx          # Live camera scanner + manual barcode / name search
│   │   │   ├── AnalysisPage.tsx         # Full product analysis: nutrition + ingredients + ML explanation
│   │   │   ├── IngredientsPage.tsx      # Deep-dive ingredient list with additive flags
│   │   │   ├── ComparisonPage.tsx       # Compare up to 4 products side-by-side
│   │   │   ├── AlternativesPage.tsx     # Recommended healthier alternatives for a product
│   │   │   ├── AssistantPage.tsx        # AI chat assistant for nutrition questions
│   │   │   ├── HistoryPage.tsx          # Paginated scan history with search and export
│   │   │   ├── SavedPage.tsx            # User's bookmarked products grid
│   │   │   ├── InsightsPage.tsx         # Personal nutrition trends and cluster placement
│   │   │   ├── ProfilePage.tsx          # Edit display name, email, avatar, dietary preferences
│   │   │   └── SettingsPage.tsx         # App preferences: theme, notifications, data export / delete
│   │   │
│   │   └── admin/               # Admin-only pages (role-gated route)
│   │       ├── AdminOverviewPage.tsx    # Platform KPIs: total users, scans/day, error rate
│   │       ├── AdminUsersPage.tsx       # User management table with role and status controls
│   │       ├── AdminProductsPage.tsx    # Product catalogue manager with manual override form
│   │       ├── AdminAnalyticsPage.tsx   # Scan analytics, top products, geographic heatmap
│   │       └── AdminMLMonitorPage.tsx   # Live model performance metrics and drift alerts
│   │
│   ├── services/                # API client layer – one file per backend domain
│   │   ├── api.ts                   # Shared Axios instance; attaches Authorization header
│   │   ├── auth.service.ts          # login, register, refresh, logout, verifyEmail, resetPassword
│   │   ├── product.service.ts       # getByBarcode, getById, search, create, update
│   │   ├── nutrition.service.ts     # getNutrition, getTrafficLight, getNutriScore
│   │   ├── ingredient.service.ts    # getIngredients, getAdditives, getAllergens
│   │   ├── classification.service.ts # classify, getLabel, getConfidence
│   │   ├── shap.service.ts          # getSHAPValues, getFeatureImportance
│   │   ├── comparison.service.ts    # compareProducts, getRadarData
│   │   ├── recommendation.service.ts # getAlternatives, getPersonalised
│   │   ├── scanner.service.ts       # scanBarcode (wraps camera logic + API call)
│   │   ├── ocr.service.ts           # uploadImage, pollOCRResult
│   │   ├── dashboard.service.ts     # getDashboardStats, getActivityTimeline
│   │   ├── assistant.service.ts     # sendMessage, getHistory, clearSession
│   │   ├── admin.service.ts         # getUsers, updateRole, deleteUser, getMLMetrics
│   │   └── experiment.service.ts    # listExperiments, getRunMetrics, compareRuns
│   │
│   ├── types/                   # Shared TypeScript type and interface definitions
│   │   ├── api.types.ts             # Generic ApiResponse<T>, PaginatedResponse<T>, ApiError
│   │   ├── auth.types.ts            # User, AuthTokens, LoginRequest, RegisterRequest
│   │   ├── product.types.ts         # Product, ProductSummary, BarcodeSearchResult
│   │   ├── nutrition.types.ts       # NutritionProfile, NutriScore, TrafficLight, Macros
│   │   ├── ingredient.types.ts      # Ingredient, Additive, Allergen, RiskLevel enum
│   │   ├── ml.types.ts              # Prediction, SHAPPayload, FeatureImportance, Experiment
│   │   ├── user.types.ts            # UserProfile, DietaryPreference, UserStats
│   │   ├── admin.types.ts           # AdminUser, MLMonitorData, PlatformStats
│   │   └── chat.types.ts            # ChatMessage, ChatSession, AssistantRole
│   │
│   ├── utils/                   # Pure helper functions (no React, no side-effects)
│   │   ├── formatters.ts            # formatDate, formatNumber, formatNutrientValue, formatScore
│   │   ├── validators.ts            # isValidEmail, isStrongPassword, isValidBarcode
│   │   ├── nutrition.utils.ts       # computeTrafficLight, gradeToColour, macroPercentages
│   │   ├── chart.utils.ts           # reshapeForRadar, buildWaterfallData, colourScale
│   │   ├── error.utils.ts           # parseApiError, isNetworkError, getErrorMessage
│   │   └── scanner.utils.ts         # decodeBarcodeFormat, normaliseBarcode, constrainStream
│   │
│   ├── App.tsx                  # Root component: Router, context providers, global error boundary
│   ├── main.tsx                 # Vite entry point: ReactDOM.createRoot + StrictMode
│   └── index.css                # Tailwind directives (@tailwind base/components/utilities) + resets
│
├── index.html                   # Vite HTML shell; <div id="root"> mount point
├── vite.config.ts               # Vite: aliases (@/), proxy to backend (/api), build chunking
├── tailwind.config.ts           # Tailwind: content paths, custom theme (colours, fonts, spacing)
├── tsconfig.json                # TypeScript: strict mode, path aliases, lib targets
├── tsconfig.node.json           # TypeScript config for Vite config file itself
├── postcss.config.js            # PostCSS: autoprefixer and tailwindcss plugins
├── .eslintrc.cjs                # ESLint: React + TypeScript + accessibility rules
├── .prettierrc                  # Prettier formatting rules (singleQuote, semi, tabWidth)
└── package.json                 # NPM scripts, dependencies, devDependencies
```

---

## 3. Backend Structure

The backend is a **FastAPI** Python application following a layered architecture: routers → services → models. It connects to PostgreSQL (via SQLAlchemy + Alembic), Redis (for caching and sessions), and loads ML artefacts from the `ml/models/` directory.

```
backend/
│
├── app/
│   │
│   ├── api/
│   │   └── v1/
│   │       ├── __init__.py              # Registers the v1 APIRouter and version prefix
│   │       └── routers/                 # One router file per domain resource
│   │           ├── auth.py                  # POST /auth/login, /auth/register, /auth/refresh, /auth/logout
│   │           ├── users.py                 # GET/PATCH /users/me, GET /users/{id} (admin)
│   │           ├── products.py              # GET /products/{barcode}, POST /products, search
│   │           ├── scanner.py               # POST /scanner/decode — raw barcode bytes → product lookup
│   │           ├── ocr.py                   # POST /ocr/upload — image → extracted nutrition text
│   │           ├── nutrition.py             # GET /nutrition/{product_id} — full nutritional profile
│   │           ├── ingredients.py           # GET /ingredients/{product_id} — parsed ingredient list
│   │           ├── classification.py        # POST /classification/predict — ML classification
│   │           ├── comparison.py            # POST /comparison — multi-product nutrient comparison
│   │           ├── recommendations.py       # GET /recommendations/{product_id} — healthier alternatives
│   │           ├── assistant.py             # POST /assistant/chat, GET /assistant/history
│   │           ├── admin.py                 # Admin CRUD: users, products, ML metrics (role-gated)
│   │           └── experiments.py           # GET /experiments, GET /experiments/{run_id}/metrics
│   │
│   ├── core/                        # App infrastructure and cross-cutting concerns
│   │   ├── config.py                    # Pydantic BaseSettings: reads all env vars with validation
│   │   ├── security.py                  # JWT creation/verification, bcrypt hashing, OAuth2 scheme
│   │   ├── database.py                  # SQLAlchemy engine, SessionLocal, Base, get_db dependency
│   │   └── redis.py                     # Redis connection pool, get_redis dependency, cache helpers
│   │
│   ├── models/                      # SQLAlchemy ORM table definitions
│   │   ├── user.py                      # User: id, email, hashed_password, role, is_verified, created_at
│   │   ├── product.py                   # Product: barcode, name, brand, category, image_url, source
│   │   ├── nutrition.py                 # NutritionFact: product_id FK, nutrient_name, value, unit
│   │   ├── ingredient.py                # Ingredient: product_id FK, name, e_number, risk_level, notes
│   │   ├── scan.py                      # ScanHistory: user_id FK, product_id FK, scanned_at, method
│   │   ├── prediction.py                # MLPrediction: product_id, model_name, label, confidence, shap_json
│   │   ├── experiment.py                # MLExperiment: run_id, model_name, params_json, metrics_json
│   │   └── chat.py                      # ChatMessage: session_id, role, content, created_at
│   │
│   ├── schemas/                     # Pydantic v2 schemas for request/response validation
│   │   ├── auth.py                      # LoginRequest, RegisterRequest, TokenResponse, RefreshRequest
│   │   ├── user.py                      # UserOut, UserUpdate, UserRoleUpdate
│   │   ├── product.py                   # ProductOut, ProductCreate, ProductUpdate, BarcodeSearchOut
│   │   ├── nutrition.py                 # NutritionProfileOut, TrafficLightOut, NutriScoreOut
│   │   ├── ingredient.py                # IngredientOut, AdditiveOut, AllergenOut
│   │   ├── classification.py            # PredictionRequest, PredictionOut, SHAPOut
│   │   ├── comparison.py                # ComparisonRequest, ComparisonOut, RadarDataOut
│   │   ├── recommendation.py            # RecommendationOut, AlternativeProductOut
│   │   ├── chat.py                      # ChatRequest, ChatMessageOut, ChatHistoryOut
│   │   ├── admin.py                     # AdminUserOut, MLMonitorOut, PlatformStatsOut
│   │   └── experiment.py                # ExperimentOut, RunMetricsOut
│   │
│   ├── services/                    # Business logic layer (called by routers)
│   │   ├── auth_service.py              # Authenticate user, issue tokens, verify email, reset password
│   │   ├── product_service.py           # Lookup product by barcode (cache → DB → OpenFoodFacts)
│   │   ├── ocr_service.py               # Pre-process image, run Tesseract/EasyOCR, parse output
│   │   ├── nutrition_service.py         # Compute Nutri-Score, traffic-light, per-serving values
│   │   ├── ingredient_service.py        # Parse ingredient string, map E-numbers, flag allergens
│   │   ├── classification_service.py    # Load model, run inference, return label + probability
│   │   ├── recommendation_service.py    # KNN / cosine similarity search for healthier products
│   │   ├── chat_service.py              # Compose system prompt, call LLM API, persist messages
│   │   └── admin_service.py             # Aggregate platform stats, enforce role checks
│   │
│   ├── ml/                          # ML model loading and inference wrappers (runtime)
│   │   ├── model_loader.py              # Singleton that loads joblib artefacts from disk at startup
│   │   ├── classifier.py                # Wraps RandomForest / XGBoost classifier; predict + predict_proba
│   │   ├── regressor.py                 # Wraps Nutri-Score regression model; predict continuous score
│   │   ├── clusterer.py                 # Wraps KMeans / DBSCAN; assign_cluster for a feature vector
│   │   ├── explainer.py                 # Wraps SHAP TreeExplainer; compute SHAP values and expected value
│   │   ├── expert_system.py             # Rule engine: sugar > 22.5 g/100 g → HIGH flag, etc.
│   │   └── search_algorithms.py         # BFS / A* / UCS on product graph for recommendation paths
│   │
│   ├── utils/                       # Stateless helper modules
│   │   ├── open_food_facts.py           # HTTP client for the OpenFoodFacts REST API (with retry)
│   │   ├── nutrition_parser.py          # Regex-based parser for raw nutrition table text from OCR
│   │   ├── ingredient_parser.py         # Tokeniser and risk-database lookup for ingredient strings
│   │   └── response_helpers.py          # success_response(), paginate(), error_response() builders
│   │
│   └── main.py                      # FastAPI app factory: create_app(), mount routers, CORS, lifespan
│
├── alembic/                         # Database migration management (Alembic)
│   ├── env.py                           # Alembic env: imports Base.metadata, sets SQLAlchemy URL
│   ├── script.py.mako                   # Template for auto-generated migration scripts
│   └── versions/                        # Individual migration revision files (auto-named)
│
├── tests/                           # Automated test suite
│   ├── conftest.py                      # Pytest fixtures: test DB, test client, auth headers
│   ├── unit/                            # Pure unit tests for services and utils
│   │   ├── test_nutrition_service.py
│   │   ├── test_ingredient_service.py
│   │   ├── test_classification_service.py
│   │   └── test_expert_system.py
│   └── integration/                     # API-level integration tests via TestClient
│       ├── test_auth.py
│       ├── test_products.py
│       ├── test_classification.py
│       └── test_recommendations.py
│
├── alembic.ini                      # Alembic configuration: script_location, sqlalchemy.url pointer
├── requirements.txt                 # Pinned production dependencies
├── requirements-dev.txt             # Additional dev/test dependencies (pytest, httpx, mypy)
└── Dockerfile                       # Multi-stage build: builder stage installs deps, runtime stage runs uvicorn
```

---

## 4. ML Pipeline Structure

The `ml/` directory is a **standalone Python project** for data science work: EDA notebooks, training scripts, evaluation, and serialised model artefacts. It is independent of the backend runtime and can be run locally or on a GPU cluster.

```
ml/
│
├── data/
│   ├── raw/                         # Original, unmodified source data files
│   │   ├── open_food_facts_en.csv       # Full OpenFoodFacts CSV dump (English products)
│   │   └── additives_database.csv       # E-number → risk level mapping from EFSA data
│   │
│   ├── processed/                   # Cleaned, feature-engineered datasets ready for modelling
│   │   ├── features_train.parquet       # Training split (80%) with all engineered features
│   │   ├── features_test.parquet        # Held-out test split (20%)
│   │   └── scaler_params.json           # Min-max / standard scaler parameters for inference
│   │
│   └── external/                    # Third-party reference files
│       ├── nutrient_reference_values.csv # EU NRVs used to compute % daily value
│       └── allergen_list.csv             # EU 14 mandatory allergen names in multiple languages
│
├── notebooks/                       # Jupyter notebooks for exploration and reporting
│   ├── 01_eda.ipynb                     # Exploratory Data Analysis: distributions, missingness, correlations
│   ├── 02_preprocessing.ipynb           # Data cleaning, imputation, encoding, train/test split
│   ├── 03_classification.ipynb          # Train and evaluate classification models (Nutri-Score A–E)
│   ├── 04_regression.ipynb              # Train and evaluate Nutri-Score numeric regression
│   ├── 05_clustering.ipynb              # KMeans / DBSCAN product clustering + PCA visualisation
│   ├── 06_shap.ipynb                    # SHAP value computation, waterfall plots, feature importance
│   └── 07_recommendation.ipynb          # Content-based filtering and search algorithm experiments
│
├── experiments/                     # Saved experiment artefacts organised by task
│   ├── classification/
│   │   ├── random_forest/               # RF hyperparameter sweep results (params + metrics JSON)
│   │   ├── xgboost/                     # XGBoost experiment runs
│   │   └── logistic_regression/         # Baseline LR runs
│   │
│   ├── regression/
│   │   ├── ridge/                       # Ridge regression experiments
│   │   └── gradient_boosting/           # GradientBoostingRegressor experiments
│   │
│   ├── clustering/
│   │   ├── kmeans/                      # KMeans k-sweep silhouette scores
│   │   └── dbscan/                      # DBSCAN epsilon / min_samples grid search
│   │
│   └── search/
│       ├── bfs_benchmark/               # Breadth-first search path quality benchmarks
│       └── astar_benchmark/             # A* heuristic comparisons
│
├── models/                          # Serialised model artefacts (versioned sub-folders)
│   ├── v1.0.0/
│   │   ├── classifier_rf.joblib         # Production RandomForest classifier
│   │   ├── regressor_gb.joblib          # Gradient boosting Nutri-Score regressor
│   │   ├── clusterer_kmeans.joblib      # KMeans model (k=8 clusters)
│   │   ├── scaler.joblib                # StandardScaler fitted on training data
│   │   └── metadata.json                # Model version, training date, dataset hash, metric summary
│   │
│   └── v1.1.0/                      # Next iteration — improved recall on grade-E products
│       ├── classifier_xgb.joblib
│       ├── regressor_gb.joblib
│       ├── clusterer_kmeans.joblib
│       ├── scaler.joblib
│       └── metadata.json
│
├── src/                             # Reusable Python modules for the ML pipeline
│   ├── __init__.py
│   ├── data_loader.py               # Loads raw CSVs / Parquet files; validates schema
│   ├── preprocessor.py              # Imputation, encoding, outlier removal, train/test split
│   ├── feature_engineering.py       # Derives ratio features, log transforms, interaction terms
│   ├── classifier.py                # Trains and evaluates classification models; saves artefacts
│   ├── regressor.py                 # Trains and evaluates regression models; saves artefacts
│   ├── clusterer.py                 # Runs KMeans / DBSCAN; exports cluster labels and centres
│   ├── explainer.py                 # Computes SHAP values via TreeExplainer; saves summary plots
│   ├── evaluator.py                 # Shared evaluation: classification_report, RMSE, silhouette
│   └── search_algorithms.py         # Graph-based product search: BFS, DFS, UCS, A*, greedy best-first
│
├── scripts/                         # CLI entry-point scripts for the full pipeline
│   ├── train_all.py                     # Runs preprocessor → feature_engineering → all trainers
│   ├── evaluate.py                      # Loads saved model, evaluates on test set, prints report
│   └── export_model.py                  # Copies latest artefacts to backend/app/ml/artefacts/
│
├── requirements.txt                 # ML-specific Python dependencies (scikit-learn, xgboost, shap, etc.)
├── setup.py                         # Editable install of the src/ package for notebook imports
└── .dvc/                            # DVC (Data Version Control) config for large data file tracking
    └── config
```

---

## 5. Docs Structure

```
docs/
├── FOLDER_STRUCTURE.md          # ← This file — canonical project map
├── ARCHITECTURE.md              # System architecture overview: component diagram, data flow
├── API_REFERENCE.md             # OpenAPI endpoint documentation (auto-generated from FastAPI)
├── ML_PIPELINE.md               # End-to-end ML pipeline: data → features → train → serve
├── DESIGN_SYSTEM.md             # UI component library guidelines and usage examples
├── DEPLOYMENT.md                # Production deployment guide: Docker, env vars, migrations
├── CONTRIBUTING.md              # Git workflow, branch naming, PR template, code style
└── CHANGELOG.md                 # Version history following Keep a Changelog format
```

---

## 6. Docker & Nginx Structure

```
docker/
├── frontend/
│   └── Dockerfile               # Multi-stage: Node build → Nginx static serving
├── backend/
│   └── Dockerfile               # Multi-stage: pip install → uvicorn runtime
└── ml/
    └── Dockerfile               # Jupyter + scikit-learn image for notebook server

nginx/
├── nginx.conf                   # Main Nginx config: worker processes, event loop
└── conf.d/
    ├── default.conf             # Upstream proxy to backend:8000, serve frontend at /
    └── ssl.conf                 # SSL termination config (Let's Encrypt / self-signed)
```

---

## 7. Key File Cross-Reference

| Concern | Frontend | Backend | ML |
|---------|----------|---------|-----|
| Entry point | `src/main.tsx` | `app/main.py` | `scripts/train_all.py` |
| Configuration | `src/config/api.config.ts` | `app/core/config.py` | `src/data_loader.py` |
| Auth | `src/context/AuthContext.tsx` | `app/api/v1/routers/auth.py` | — |
| Product data | `src/services/product.service.ts` | `app/services/product_service.py` | `ml/data/raw/` |
| ML inference | `src/services/classification.service.ts` | `app/ml/classifier.py` | `ml/src/classifier.py` |
| SHAP | `src/components/features/SHAPChart.tsx` | `app/ml/explainer.py` | `ml/src/explainer.py` |
| Styling | `tailwind.config.ts`, `src/index.css` | — | — |
| DB schema | — | `app/models/`, `alembic/` | — |
| Tests | (Vitest — TBD) | `backend/tests/` | (notebook assertions) |

---

## 8. Environment Variables Reference

All variables are declared in `.env.example` at the repo root.

```
# ── Database ──────────────────────────────────────────────────
DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/nutriscan

# ── Redis ─────────────────────────────────────────────────────
REDIS_URL=redis://localhost:6379/0

# ── Security ──────────────────────────────────────────────────
JWT_SECRET_KEY=change_me_in_production
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# ── External APIs ─────────────────────────────────────────────
OPEN_FOOD_FACTS_USER_AGENT=NutriScanAI/1.0
LLM_API_KEY=your_gemini_or_openai_key_here
LLM_MODEL=gemini-2.0-flash

# ── ML ────────────────────────────────────────────────────────
ML_MODEL_VERSION=v1.1.0
ML_ARTEFACTS_PATH=/app/ml/artefacts

# ── Frontend (Vite public vars) ────────────────────────────────
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_APP_NAME=NutriScan AI

# ── Misc ──────────────────────────────────────────────────────
ENVIRONMENT=development          # development | staging | production
CORS_ORIGINS=http://localhost:5173
LOG_LEVEL=INFO
```

---

> **Last updated:** 2026-11-21 | **Maintainer:** NutriScan AI Team
