# NutriScan AI – Comprehensive Development Roadmap

> **Project Title:** An Explainable Machine Learning Framework for Packaged Food Ingredient Analysis, Nutritional Risk Classification and Intelligent Product Recommendation  
> **Document Version:** 1.0.0  
> **Last Updated:** 2026-11-21  
> **Project Scope:** Academic AIML Major Project, Research Demonstration & Production-Grade Food-Tech Prototype  

---

## Table of Contents

1. [Roadmap Overview & Strategic Milestones](#1-roadmap-overview--strategic-milestones)
2. [Phase 1: Project Foundation & Design System](#2-phase-1-project-foundation--design-system)
3. [Phase 2: Authentication & Authorization System](#3-phase-2-authentication--authorization-system)
4. [Phase 3: Landing Page & User Analytics Dashboard](#4-phase-3-landing-page--user-analytics-dashboard)
5. [Phase 4: Multimodal Product Scanner](#5-phase-4-multimodal-product-scanner)
6. [Phase 5: Food Intelligence & Expert Rules Engine](#6-phase-5-food-intelligence--expert-rules-engine)
7. [Phase 6: Machine Learning & Explainable AI (SHAP) Integration](#7-phase-6-machine-learning--explainable-ai-shap-integration)
8. [Phase 7: Product Comparison & Heuristic Recommendation Engine](#8-phase-7-product-comparison--heuristic-recommendation-engine)
9. [Phase 8: Conversational AI Food Assistant](#9-phase-8-conversational-ai-food-assistant)
10. [Phase 9: Administrative Dashboard & Model Governance](#10-phase-9-administrative-dashboard--model-governance)
11. [Phase 10: End-to-End Integration, Verification & Polish](#11-phase-10-end-to-end-integration-verification--polish)
12. [Parallel Backend Development Track](#12-parallel-backend-development-track)
13. [Parallel Machine Learning & Data Science Track](#13-parallel-machine-learning--data-science-track)
14. [Risk Matrix & Technical Mitigation Strategy](#14-risk-matrix--technical-mitigation-strategy)
15. [Academic Deliverables, Viva Preparation & Evaluation Criteria](#15-academic-deliverables-viva-preparation--evaluation-criteria)

---

## 1. Roadmap Overview & Strategic Milestones

The NutriScan AI development lifecycle is structured across 10 sequential, test-driven phases designed to align with university capstone requirements, academic viva milestones, and production software standards.

```
Timeline: 16-Week Implementation Schedule
===================================================================================
Week 01-02: [Phase 1: Foundation & UI System] + [Backend B1: DB Schema & Core]
Week 03-04: [Phase 2: Authentication System] + [Backend B2: Auth Services]
Week 05-06: [Phase 3: Landing & Dashboard]   + [ML Track ML1-ML2: Data EDA & Prep]
Week 07-08: [Phase 4: Multimodal Scanner]    + [Backend B3-B4: OFF API & OCR]
Week 09-10: [Phase 5: Food Intelligence]     + [Backend B5: Nutrition & Expert Rules]
Week 11-12: [Phase 6: ML & SHAP Integration] + [ML Track ML3-ML7: Models & XAI]
Week 13-14: [Phase 7: Comparison & Recomm.]  + [ML Track ML8: Search Algorithms]
Week 15   : [Phase 8: AI Assistant]         + [Phase 9: Admin & Governance]
Week 16   : [Phase 10: End-to-End Testing, Optimization & Viva Demonstration]
===================================================================================
```

---

## 2. Phase 1: Project Foundation & Design System

### 2.1 Objectives
Establish the modern build infrastructure, configuration tokens, typography, color semantics, reusable presentation primitives, and foundational layout shells.

### 2.2 Key Deliverables & Files
- **Environment & Build Setup:**
  - `frontend/package.json` with pinned, stable dependencies (React 18, Vite 5, Tailwind CSS 3, Lucide React).
  - `frontend/vite.config.ts` configuring path aliases (`@/` -> `src/`), proxy rules, and build splitting.
  - `frontend/tailwind.config.ts` with custom color tokens:
    - Primary: Forest Green (`#166534`, `#15803d`)
    - Secondary: Fresh Leaf Green (`#22c55e`, `#4ade80`)
    - Accent: Soft Mint (`#dcfce7`, `#bbf7d0`)
    - Background: Off-white canvas (`#f8fafc`, `#f1f5f9`)
    - Card Surface: Pure white (`#ffffff`) with subtle elevations
    - Text: Dark Charcoal (`#0f172a`), Muted Slate (`#64748b`)
  - `frontend/src/config/design-tokens.ts`: Centralized design system constants.
- **Design System UI Primitives (`src/components/ui/`):**
  - `Button.tsx`: Variants (`primary`, `secondary`, `outline`, `ghost`, `danger`), loading spinners, icon slots.
  - `Input.tsx`: Controlled input with floating labels, helper text, and validation error messages.
  - `Card.tsx`: Reusable surface card container with `CardHeader`, `CardContent`, and `CardFooter`.
  - `Badge.tsx`: Color-coded semantic pill (NutriScore grades A-E, data source tags, allergen warnings).
  - `Modal.tsx`: Focus-trapped, accessible modal dialog with backdrop dismiss and escape key listeners.
  - `Toast.tsx`: Transient notification queue supporting `success`, `error`, `info`, and `warning`.
  - `Table.tsx`: Responsive data table supporting sortable column headers, pagination controls, and empty rows.
  - `Tabs.tsx`: Accessible tab strip with animated active indicators.
  - `Skeleton.tsx`: Content-aware pulsing placeholder components for card, table, and metric layouts.
  - `EmptyState.tsx`: Meaningful empty states featuring SVG illustrations and contextual action buttons.
  - `ErrorState.tsx`: Graceful component error boundary fallback with a retry trigger.
- **Application Layout Shells (`src/components/layout/`):**
  - `AppLayout.tsx`: Authenticated container hosting the collapsible sidebar, responsive header, and main outlet.
  - `PublicLayout.tsx`: Marketing layout with sticky navigation bar and comprehensive footer.
  - `AuthLayout.tsx`: Centered, minimal layout with brand visual preview for login and registration.
  - `Sidebar.tsx`: Navigation menu with active route highlighting and role-based link filtering.
  - `Header.tsx`: Context header displaying breadcrumbs, search shortcut, and user profile avatar menu.

### 2.3 Verification & Definition of Done
- Complete component library renders flawlessly in isolation.
- Design tokens pass WCAG 2.1 AA accessibility contrast checks.
- Responsive breakpoints tested across mobile (375px), tablet (768px), and desktop (1440px).

---

## 3. Phase 2: Authentication & Authorization System

### 3.1 Objectives
Develop an enterprise-grade authentication interface and token management system complying with the strict security specification: JWT access tokens held exclusively in React runtime memory, and refresh tokens secured in `HttpOnly` cookies.

### 3.2 Key Deliverables & Files
- **State Management & Interceptors:**
  - `src/context/AuthContext.tsx`: Tracks `user`, `accessToken`, `isAuthenticated`, `isLoading`, and `role`.
  - `src/hooks/useAuth.ts`: Convenient hook exposing auth state and dispatch methods.
  - `src/services/api.ts`: Centralized Axios instance with request/response interceptors implementing queue-based silent 401 token refresh.
  - `src/services/auth.service.ts`: API methods for login, registration, logout, refresh, password reset, and verification.
- **Authentication Pages (`src/pages/public/`):**
  - `LoginPage.tsx`: Email/password form with client validation, show/hide password toggle, and rate-limit feedback.
  - `RegisterPage.tsx`: Registration form with real-time password strength meter (entropy estimation) and terms checkbox.
  - `ForgotPasswordPage.tsx`: Email dispatch request interface.
  - `ResetPasswordPage.tsx`: Cryptographic token validation with new password confirmation.
  - `EmailVerificationPage.tsx`: Automatic query parameter token submission with verified state transition.
- **Routing & Guards:**
  - `src/components/guards/ProtectedRoute.tsx`: Restricts authenticated routes, redirecting unauthenticated visitors to `/login`.
  - `src/components/guards/AdminRoute.tsx`: Restricts administrative routes, verifying `user.role === 'admin'`.

### 3.3 Verification & Definition of Done
- Refreshing the browser on a protected route automatically triggers `/api/v1/auth/refresh` without logging the user out.
- Inspecting `localStorage` and `sessionStorage` confirms zero security tokens are persisted on client storage.
- Expired sessions cleanly display an expiration alert and redirect to login.

---

## 4. Phase 3: Landing Page & User Analytics Dashboard

### 4.1 Objectives
Build an authoritative, scientific landing page that establishes the research context of NutriScan AI, paired with a personalized analytics dashboard for authenticated users.

### 4.2 Key Deliverables & Files
- **Public Showcase Pages:**
  - `src/pages/public/LandingPage.tsx`:
    - Hero Section: Headline *"Know What's Inside. Choose What's Better."*, CTA buttons, live product preview.
    - How It Works: Interactive step-by-step breakdown (Scan -> Extract -> Classify -> Explain -> Recommend).
    - Core Capabilities Grid: Barcode decoding, ingredient analysis, additive safety, XAI SHAP plots.
    - Scientific Rigor & Dataset Section: Open Food Facts attribution, research methodology, IEEE paper context.
    - Call to Action & Research Footer.
  - `src/pages/public/AboutPage.tsx`: Project architecture narrative, academic background, team, and disclaimer.
- **User Dashboard (`src/pages/app/DashboardPage.tsx`):**
  - Metric Summary Cards: Total Scans, Products Analyzed, Saved Products, Comparisons Performed.
  - Activity Trend Chart (Plotly): Weekly and monthly scanning frequency line chart.
  - Nutritional Category Breakdown (Plotly): Interactive donut chart showing scanned food category proportions.
  - Recent Scans Feed: Card-based chronological feed with quick link to full product intelligence reports.
  - Quick Alternative Recommendations: Highlights recently generated healthier substitutes.

### 4.3 Verification & Definition of Done
- Landing page renders without layout shifts (CLS < 0.1) and achieves >90 Google Lighthouse performance score.
- Dashboard gracefully renders `EmptyState` components when user scan history is empty.
- Plotly charts resize dynamically across viewport changes.

---

## 5. Phase 4: Multimodal Product Scanner

### 5.1 Objectives
Deliver a unified, accessible multimodal food scanner supporting live camera QR/barcode scanning, manual barcode search, and food package label photo upload for optical character recognition.

### 5.2 Key Deliverables & Files
- **Scanner View Container (`src/pages/app/ScannerPage.tsx`):**
  - Tabbed interface switching between:
    1. Scan Barcode (Camera)
    2. Scan QR Code (Camera)
    3. Upload Food Label (OCR)
    4. Enter Barcode Manually
- **Scanner Feature Components (`src/components/features/scanner/`):**
  - `CameraViewfinder.tsx`: Video stream element with scanning boundary overlay, permission error handling, and camera device switcher.
  - `BarcodeScanner.tsx`: Integrates `@zxing/browser` MultiFormatReader for real-time EAN-13, EAN-8, UPC-A, and UPC-E detection.
  - `QRScanner.tsx`: ZXing QR decoder with URL-vs-product-ID parsing.
  - `ManualBarcodeInput.tsx`: Form with numeric formatting, barcode length validation, and instant lookup dispatch.
  - `LabelImageUploader.tsx`: Drag-and-drop zone with image preview, crop guidance, upload progress, and OCR extraction progress.
  - `ScanResultPreviewModal.tsx`: Transient modal displaying extracted product metadata before navigating to the full analysis view.

### 5.3 Verification & Definition of Done
- Camera scanner smoothly requests permissions and displays actionable troubleshooting if permission is denied.
- Barcode detection triggers within 500ms of framing a clear barcode.
- Image uploads support JPG/PNG/WebP formats up to 10MB with optical loading feedback.

---

## 6. Phase 5: Food Intelligence & Expert Rules Engine

### 6.1 Objectives
Develop the flagship product analysis dashboard, presenting detailed nutritional facts, ingredient categorization, additive safety profiling, declared allergen detection, and transparent expert-system rule evaluations.

### 6.2 Key Deliverables & Files
- **Product Analysis View (`src/pages/app/AnalysisPage.tsx`):**
  - Product Header: High-resolution image, title, brand, category tags, barcode chip, and provenance badge (Verified Label / OCR / ML Inferred).
  - Data Completeness Meter: Visual indicator displaying percentage of declared nutritional fields available.
  - Unit Toggle: Switch seamlessly between *Per 100g / 100ml* and *Per Serving*.
- **Nutritional Analysis Components (`src/components/features/nutrition/`):**
  - `NutritionGrid.tsx`: Metric cards for Calories, Sugar, Added Sugar, Protein, Carbohydrates, Total Fat, Saturated Fat, Trans Fat, Sodium, Fiber.
  - `MacronutrientDonut.tsx`: Caloric distribution breakdown (Carbs 4kcal/g, Protein 4kcal/g, Fat 9kcal/g).
  - `DailyValueBars.tsx`: Progress bars benchmarked against standard 2,000 kcal daily reference intakes (DV%).
- **Ingredient & Additive Intelligence (`src/components/features/ingredients/`):**
  - `IngredientList.tsx`: Formatted declared ingredient text with highlighted additive keywords.
  - `AdditiveBadge.tsx`: Categorized badges (Emulsifiers, Preservatives, Sweeteners, Artificial Colors, Flavor Enhancers).
  - `AdditiveDetailDrawer.tsx`: Expandable drawer showing INS/E-number, declared function, regulatory evaluations (EFSA/FSSAI/FDA), and neutral, evidence-based descriptions.
  - `AllergenBanner.tsx`: High-visibility warning alert for statutory allergens (Gluten, Peanuts, Soy, Milk, Eggs, etc.).
- **Intelligent Processing Pipeline Visualizer (`src/components/features/workflow/`):**
  - `WorkflowPipelineVisualizer.tsx`: 10-stage horizontal stepper visualizing ingestion, identification, retrieval, OCR, normalization, additive parsing, expert rules, ML inference, XAI attribution, and recommendation.
- **Rule-Based Expert System Panel (`src/components/features/expert_system/`):**
  - `ExpertSystemPanel.tsx`: Card listing all triggered heuristic screening rules (`HIGH_SUGAR`, `HIGH_SODIUM`, `ALLERGEN_DETECTED`) displaying observed values, threshold conditions, regulatory sources, and clinical context.

### 6.3 Verification & Definition of Done
- Missing nutritional fields explicitly render as *"Not Available"* rather than defaulting to zero.
- Additive descriptions are strictly informative and avoid fear-based messaging.
- Processing pipeline visualizer clearly indicates current and completed stages.

---

## 7. Phase 6: Machine Learning & Explainable AI (SHAP) Integration

### 7.1 Objectives
Incorporate machine learning predictions into the product analysis view, provide interactive SHAP feature attribution visualizations, and create a comprehensive model performance evaluation page for academic examination.

### 7.2 Key Deliverables & Files
- **Product-Level ML & XAI Widgets:**
  - `src/components/features/ml/ClassificationCard.tsx`: Displays predicted NutriScore grade (A-E), model name, model version, prediction confidence, and probability distribution across all 5 classes.
  - `src/components/features/ml/SHAPWaterfallChart.tsx`: Plotly-powered waterfall plot demonstrating how specific nutritional metrics pushed the model prediction toward or away from higher risk grades.
  - `src/components/features/ml/SHAPFeatureImportanceBar.tsx`: Horizontal bar chart of top positive and negative contributing features.
  - `src/components/features/ml/SHAPNarrativeExplanation.tsx`: Plain-language translation of mathematical feature weights.
- **Academic Model Insights Page (`src/pages/app/InsightsPage.tsx`):**
  - Production Model Overview: Selected model architecture (Random Forest / Stacking Classifier), hyperparameters, training dataset size, and validation split.
  - Model Comparison Matrix: Interactive table comparing all 9 implemented algorithms across Accuracy, Precision, Recall, F1-Score, and ROC-AUC.
  - Confusion Matrix Heatmap (Plotly): Multi-class evaluation heatmap with normalized percentage toggles.
  - ROC-AUC Multi-Class Curves (Plotly): One-vs-Rest ROC curves with AUC annotations.
  - Regression Analysis Panel: Actual vs Predicted energy scatter plot, residual error histograms, and RMSE/MAE/R² metrics.
  - Unsupervised Clustering Viewer (Plotly 3D / 2D): Interactive scatter plot of nutritional clusters, accompanied by the Elbow curve and Silhouette score diagnostics.

### 7.3 Verification & Definition of Done
- All model metrics and SHAP values load directly from backend API endpoints; no synthetic data is fabricated.
- If experiments have not yet been logged on the backend, clear *"Experiment results pending"* states are rendered.

---

## 8. Phase 7: Product Comparison & Heuristic Recommendation Engine

### 8.1 Objectives
Enable side-by-side multi-product nutritional comparison (up to 4 products) and build an intelligent recommendation interface that discovers healthier alternatives using heuristic search algorithms.

### 8.2 Key Deliverables & Files
- **Product Comparison (`src/pages/app/ComparisonPage.tsx`):**
  - Product Selector: Search bar with autocomplete chips allowing users to add 2 to 4 products to the comparison matrix.
  - `ComparisonMatrixTable.tsx`: Side-by-side row comparison of Calories, Macronutrients, NutriScore, Additive Counts, and Allergen status.
  - `NutritionalRadarChart.tsx`: Multi-series Plotly radar chart overlaying nutritional footprints.
  - `PlainLanguageDiff.tsx`: Bulleted differential insights (e.g., *"Product A contains 45% less sugar and 3x more dietary fiber than Product B"*).
- **Healthier Alternatives (`src/pages/app/AlternativesPage.tsx`):**
  - Recommendation Filter Bar: Sliders for Max Sugar, Max Sodium, Min Protein, and Category lock.
  - `AlternativeProductCard.tsx`: Product preview displaying nutritional delta badges (e.g., `"-12g Sugar"`, `"+4g Protein"`).
  - `SearchAlgorithmInspector.tsx`: Collapsible academic panel explaining how A* / Heuristic search prioritized the suggested alternative (showing $g(n)$, $h(n)$, and evaluated candidate counts).

### 8.3 Verification & Definition of Done
- Product comparisons dynamically adjust columns as products are added or removed.
- Comparisons never declare a product universally "healthier" without qualifying the specific nutritional parameters.

---

## 9. Phase 8: Conversational AI Food Assistant

### 8.1 Objectives
Develop an intelligent conversational assistant capable of answering user queries about ingredients, additives, nutritional values, and diet trade-offs within the context of a selected food product.

### 8.2 Key Deliverables & Files
- **AI Assistant View (`src/pages/app/AssistantPage.tsx`):**
  - Product Context Bar: Displays the currently active product being discussed, with a dropdown to switch context or clear context for general queries.
  - `ChatThread.tsx`: Message stream with distinct styling for user prompts and assistant replies.
  - `ChatMessage.tsx`: Markdown-rendered response bubble supporting bold text, bullet points, and nutritional data tables.
  - `SuggestedPrompts.tsx`: Context-aware starter pills (e.g., *"Is this safe for someone with lactose intolerance?"*, *"Explain the role of INS 322"*).
  - `ChatInput.tsx`: Auto-resizing textarea with keyboard submission (Enter to send, Shift+Enter for newline) and loading/typing indicators.

### 8.3 Verification & Definition of Done
- The assistant gracefully incorporates active product nutritional data into prompt payloads.
- Clear error handling is provided when the backend LLM service encounters rate limits or network latency.

---

## 10. Phase 9: Administrative Dashboard & Model Governance

### 10.1 Objectives
Create a protected administration area for authorized staff to oversee registered users, audit catalog product entries, and monitor machine learning experiment logs and production model versions.

### 10.2 Key Deliverables & Files
- **Admin Shell & Dashboard (`src/pages/admin/`):**
  - `AdminLayout.tsx`: Administrative layout featuring an amber-accented governance header.
  - `AdminOverviewPage.tsx`: High-level operational KPIs (Total Users, Active Today, Products Analyzed, OCR Processing Success Rate, Average Model Inference Time).
  - `AdminUsersPage.tsx`: Searchable, paginated user management table with account activation/deactivation actions.
  - `AdminProductsPage.tsx`: Product database monitoring table with filters for data source (`open_food_facts`, `ocr`, `manual`) and completeness scores.
  - `AdminMLMonitorPage.tsx`: Production model registry table displaying deployed model versions, training timestamps, benchmark metrics, and status controls.

### 10.3 Verification & Definition of Done
- Non-admin users attempting to navigate to `/admin` are intercepted by `AdminRoute` and redirected to the user dashboard.
- Administrative actions prompt for modal confirmation before triggering state changes.

---

## 11. Phase 10: End-to-End Integration, Verification & Polish

### 11.1 Objectives
Execute comprehensive end-to-end user journeys, conduct accessibility and cross-browser audits, optimize bundle sizes, and verify the frontend against live backend APIs.

### 11.2 Key Deliverables & Files
- Real backend API connection validation across all 15 centralized service modules.
- Responsive testing across mobile, tablet, laptop, and ultra-wide desktop monitors.
- Automated Vitest unit test suite achieving >70% coverage across core services, hooks, and UI utilities.
- Automated Playwright E2E suites verifying login, scanning, analysis, comparison, and recommendation flows.
- Production build optimization: dynamic code splitting, route-level lazy loading (`React.lazy`), and asset compression.

---

## 12. Parallel Backend Development Track

| Backend Phase | Title | Key Architectural Deliverables |
|---|---|---|
| **B1** | Core Architecture & Data Models | FastAPI setup, SQLAlchemy 2.0 models, Alembic migrations, PostgreSQL connection pooling, Redis client. |
| **B2** | Authentication & Security Service | Dual-token issuance, bcrypt password hashing, HttpOnly cookie management, email verification tokens. |
| **B3** | Product & OFF Integration Service | Local PostgreSQL product lookup, Open Food Facts v2 API cache-through, Redis 24hr response caching. |
| **B4** | Multimodal OCR Extraction Pipeline | Tesseract OCR / Google Vision integration, image binarization, regex nutrition label parser. |
| **B5** | Nutrition & Deterministic Expert System | Micronutrient calculation, completeness scoring, WHO/FSA deterministic rule evaluation engine. |
| **B6** | Machine Learning Inference Service | Deserialization of trained scikit-learn models (joblib), feature vectorization, SHAP TreeExplainer inference. |
| **B7** | Comparison & Recommendation Engine | Heuristic graph traversal, A* search optimization, nutritional distance metric computation. |
| **B8** | Conversational Assistant Orchestration | Product context assembly, prompt formatting, LLM provider integration, rate limiting. |
| **B9** | Administration & Telemetry API | User status management, product data audits, ML experiment registry endpoints. |
| **B10** | Production Hardening & Containerization | Dockerfile multi-stage builds, Nginx reverse proxy configuration, Celery worker orchestration. |

---

## 13. Parallel Machine Learning & Data Science Track

| ML Phase | Title | Key Scientific Deliverables |
|---|---|---|
| **ML1** | Dataset Acquisition & Curation | Download Open Food Facts global CSV dump, filter packaged food records with complete nutritional fields. |
| **ML2** | Preprocessing & Feature Engineering | Missing value imputation, IQR outlier clipping, derived ratio synthesis (sugar-to-carb, protein-to-calorie). |
| **ML3** | Multiclass Classification Experiments | Train & evaluate: Logistic Regression, Decision Tree, SVM, KNN, Naive Bayes, Random Forest via 5-fold CV. |
| **ML4** | Advanced Ensemble Modeling | Train Voting Classifier, Stacking Classifier (with logistic meta-learner), and AdaBoost. |
| **ML5** | Nutritional Regression Analysis | Train Ridge, Lasso, and Random Forest regressors to predict energy density and validate declared values. |
| **ML6** | Unsupervised Nutritional Clustering | Execute K-Means clustering ($k=2 \dots 15$), calculate Elbow inertia and Silhouette scores. |
| **ML7** | Explainable AI Integration | Fit SHAP TreeExplainer and KernelExplainer; serialize baseline expected values and feature contribution masks. |
| **ML8** | Heuristic Search Algorithm Implementation | Code and benchmark BFS, DFS, UCS, Greedy Best-First, and A* for nutritional substitute discovery. |
| **ML9** | Model Evaluation, Benchmarking & Serialization | Generate final confusion matrices, ROC curves, cross-validation metrics; serialize models via `joblib`. |
| **ML10** | Experiment Logging to PostgreSQL | Populate `ml_experiments` registry with full hyperparameter logs and validation metrics. |

---

## 14. Risk Matrix & Technical Mitigation Strategy

| Risk ID | Risk Description | Severity | Likelihood | Technical Mitigation Strategy |
|---|---|---|---|---|
| **RSK-01** | Browser camera access blocked by user or non-HTTPS context | High | Medium | Implement clear permission guidance; provide automatic fallback to manual barcode input and file dropzone. |
| **RSK-02** | Poor OCR accuracy on crumpled or curved food packaging | High | High | Display image preprocessing suggestions; return optical confidence scores; provide interactive user editing table before analysis. |
| **RSK-03** | Incomplete nutritional declarations in crowdsourced OFF data | Medium | High | Compute and display `data_completeness_score`; explicitly flag missing fields as *"Not Available"*; never silently impute zeros. |
| **RSK-04** | High computational latency during on-demand SHAP calculation | Medium | Medium | Pre-compute and cache SHAP values for common products; use optimized `TreeExplainer` algorithms; run asynchronous Celery tasks. |
| **RSK-05** | Token expiration during multi-step product analysis | Medium | Low | Axios response interceptor automatically handles silent 401 token refresh queue, replaying stalled requests seamlessly. |

---

## 15. Academic Deliverables, Viva Preparation & Evaluation Criteria

### 15.1 University Capstone Evaluation Checklist
- **System Architecture Demonstration:** Clear presentation of the 3-tier distributed model, API contracts, and database normalization.
- **Machine Learning Rigor:** Comparative evaluation across 9 algorithms, confusion matrices, ROC-AUC curves, and cross-validation variance.
- **Explainable AI Defense:** Demonstration of SHAP game-theoretic mathematical foundations and local feature attribution.
- **Live Demonstration Workflow:** Live scanning of real-world food items, OCR label extraction, additive safety breakdown, and healthier product recommendations.

### 15.2 Viva Voice Questions & Model Answers
- *Q: Why use SHAP instead of LIME for model explainability?*  
  **A:** SHAP is grounded in cooperative game theory (Shapley values), guaranteeing efficiency, symmetry, dummy, and additivity properties, which provides mathematically consistent local feature attributions across tree-based ensembles.
- *Q: Why store JWT access tokens in memory rather than localStorage?*  
  **A:** `localStorage` is vulnerable to extraction via Cross-Site Scripting (XSS). Memory storage ensures scripts cannot access tokens, while an `HttpOnly`, `SameSite=Lax` refresh token cookie enables seamless session renewal.
