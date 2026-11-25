# NutriScan AI – Complete Frontend Implementation Plan

> **Document Version:** 1.0.0  
> **Last Updated:** 2026-11-21  
> **Project Scope:** Academic AIML Major Project, Research Paper Demonstration, Viva Evaluation & Production-Quality Food-Tech Platform  
> **Status:** Implementation Plan & Specification (Engineering Baseline – Awaiting User Approval)  

---

## Table of Contents

1. [Frontend Architecture Overview](#1-frontend-architecture-overview)
2. [Complete Application Page Structure](#2-complete-application-page-structure)
3. [Navigation Architecture (Public, Authenticated, Admin)](#3-navigation-architecture-public-authenticated-admin)
4. [Component Hierarchy & Composition Model](#4-component-hierarchy--composition-model)
5. [Frontend Folder & File Structure](#5-frontend-folder--file-structure)
6. [Design System & Reusable UI Primitives](#6-design-system--reusable-ui-primitives)
7. [Authentication & Session Integration](#7-authentication--session-integration)
8. [User Dashboard Architecture](#8-user-dashboard-architecture)
9. [Multimodal Smart Scanner (QR, Barcode, OCR)](#9-multimodal-smart-scanner-qr-barcode-ocr)
10. [Product Analysis Dashboard](#10-product-analysis-dashboard)
11. [Scientific Nutrition Data Visualizations](#11-scientific-nutrition-data-visualizations)
12. [Ingredient & Chemical Additive Intelligence](#12-ingredient--chemical-additive-intelligence)
13. [Intelligent-Agent Workflow & Rule-Based Expert System](#13-intelligent-agent-workflow--rule-based-expert-system)
14. [Side-by-Side Product Comparison](#14-side-by-side-product-comparison)
15. [Healthier Alternative Recommendation Engine](#15-healthier-alternative-recommendation-engine)
16. [Heuristic Search Algorithm Integration](#16-heuristic-search-algorithm-integration)
17. [Multiclass Classification & Ensemble Learning Visualization](#17-multiclass-classification--ensemble-learning-visualization)
18. [Nutritional Value Regression Visualization](#18-nutritional-value-regression-visualization)
19. [Unsupervised K-Means Clustering & Segmentation](#19-unsupervised-k-means-clustering--segmentation)
20. [Explainable AI (XAI) – SHAP Attribution Plots](#20-explainable-ai-xai--shap-attribution-plots)
21. [AI Insights & Model Governance Dashboard](#21-ai-insights--model-governance-dashboard)
22. [Conversational AI Food Assistant](#22-conversational-ai-food-assistant)
23. [Administrative Portal & Governance](#23-administrative-portal--governance)
24. [Complete API Endpoint-to-Page Mapping](#24-complete-api-endpoint-to-page-mapping)
25. [Client-Side State Management Strategy](#25-client-side-state-management-strategy)
26. [Global Error Handling & Fallback Strategy](#26-global-error-handling--fallback-strategy)
27. [Responsive Design Matrix & Accessibility (WCAG 2.1 AA)](#27-responsive-design-matrix--accessibility-wcag-21-aa)
28. [Frontend Testing Architecture (Unit, Integration, E2E)](#28-frontend-testing-architecture-unit-integration-e2e)
29. [Phase-Wise Incremental Implementation Roadmap](#29-phase-wise-incremental-implementation-roadmap)
30. [Frontend/Backend Dependencies, Gaps & Risk Management](#30-frontendbackend-dependencies-gaps--risk-management)

---

## 1. Frontend Architecture Overview

NutriScan AI is architectured as a high-performance, responsive Single Page Application (SPA) built using **React 18**, **TypeScript 5**, **Vite 5**, and **Tailwind CSS 3**.

### Core Architectural Principles

```
+-------------------------------------------------------------------------------------------------+
|                                    NUTRISCAN AI CLIENT ARCHITECTURE                             |
+-------------------------------------------------------------------------------------------------+
|  [PRESENTATION LAYER]                                                                           |
|   - Design System Primitives (Button, Card, Badge, Modal, Tabs, Table, Skeleton, Toast, etc.)   |
|   - Scientific Visualizations (Plotly.js: SHAP Waterfall, ROC, Heatmap, Donut, Radar, Scatter)  |
|   - Computer Vision Components (@zxing/browser MultiFormat video decoder + OCR file dropzone)   |
|                                                                                                 |
|  [LAYOUT & ROUTING LAYER]                                                                       |
|   - React Router DOM v6 with declarative routing and code-splitting (React.lazy)                |
|   - Route Guards: <PublicRoute>, <ProtectedRoute>, <AdminRoute>                                 |
|   - Shell Wrappers: PublicLayout, AppLayout (Collapsible Sidebar + Header), AdminLayout        |
|                                                                                                 |
|  [STATE & CONTEXT LAYER]                                                                        |
|   - AuthContext: In-memory JWT access token (15-min life), user profile, session hydration      |
|   - AppContext: Active product context, notification queue, toast state, search filters         |
|   - React Hook Form + Zod: Uncontrolled, performant form state and client schema validation     |
|                                                                                                 |
|  [CENTRALIZED SERVICE LAYER]                                                                    |
|   - Axios client instance with BaseURL '/api/v1' and credentials: true                          |
|   - Request Interceptor: Injects Authorization: Bearer <memory_token>                           |
|   - Response Interceptor: Catches 401, triggers silent POST /auth/refresh, replays queue        |
|   - 15 Domain Service Modules (auth, product, scanner, nutrition, classification, etc.)         |
+-------------------------------------------------------------------------------------------------+
```

### Data Provenance & Integrity Principle
A foundational tenet of NutriScan AI is **absolute transparency of data provenance**:
1. **Retrieved Label Data:** Sourced directly from verified databases (Open Food Facts verified entries, local DB). Rendered with a solid green *"Verified Label"* badge.
2. **OCR-Extracted Data:** Parsed optically from user packaging photos. Accompanied by confidence scores and a yellow *"OCR Extracted"* badge.
3. **ML-Predicted Classifications:** Probabilistic estimates output by trained scikit-learn models. Displayed with model versions, class probabilities, and a purple *"ML Prediction"* tag. Never presented as certified label information.
4. **Rule-Based Heuristic Flags:** Deterministic threshold screenings (WHO/FSA guidelines). Rendered in a dedicated *"Expert System Observations"* section with an amber/blue tag.
5. **Unavailable Data:** Fields absent from packaging are explicitly marked as *"Not Available"*. The application **never** invents data or defaults missing values to `0`.

---

## 2. Complete Application Page Structure

The application comprises 24 dedicated page views categorized across three distinct operating environments:

```
NUTRISCAN AI SITEMAP
|
+--- PUBLIC ENVIRONMENT (Unauthenticated / Marketing)
|    |-- Landing Page (/)
|    |-- About NutriScan AI (/about)
|    |-- Features Showcase (/features)
|    |-- Sign In (/login)
|    |-- Create Account (/register)
|    |-- Forgot Password (/forgot-password)
|    |-- Reset Password (/reset-password)
|    +-- Email Verification (/verify-email)
|
+--- AUTHENTICATED USER ENVIRONMENT (/app/...)
|    |-- Overview Dashboard (/app/dashboard)
|    |-- Smart Scanner (/app/scanner)
|    |-- Product Nutrition Analysis (/app/analysis/:productId)
|    |-- Ingredient Intelligence (/app/ingredients/:productId)
|    |-- Product Comparison (/app/comparison)
|    |-- Healthier Alternatives (/app/alternatives/:productId)
|    |-- Conversational AI Food Assistant (/app/assistant)
|    |-- Scan History (/app/history)
|    |-- Saved Products (/app/saved)
|    |-- AI Insights & Model Performance (/app/insights)
|    |-- User Profile (/app/profile)
|    +-- Application Settings (/app/settings)
|
+--- ADMINISTRATIVE ENVIRONMENT (/admin/...)
     |-- Admin Overview Dashboard (/admin/overview)
     |-- User Management (/admin/users)
     |-- Product Catalog Audit (/admin/products)
     |-- Application Usage Analytics (/admin/analytics)
     +-- ML Model Registry & Monitoring (/admin/ml-monitor)
```

---

## 3. Navigation Architecture (Public, Authenticated, Admin)

### 3.1 Public Navigation
- **Header:** Logo (NutriScan AI), Navigation links (*Features*, *About*, *Research*), Action buttons (*Sign In*, *Start Scanning / Register*).
- **Footer:** Academic disclaimer, University AIML Capstone citations, Open Food Facts ODbL license attribution, GitHub repository link, terms and privacy policies.

### 3.2 Authenticated User Navigation
- **Collapsible Sidebar (Desktop) / Slide-out Drawer (Mobile):**
  - Section 1: Core Analysis
    - *Overview* (`/app/dashboard`) — Icon: `LayoutDashboard`
    - *Smart Scanner* (`/app/scanner`) — Icon: `Scan`
    - *Nutrition Analysis* (`/app/analysis/:id`) — Icon: `PieChart`
    - *Ingredient Intelligence* (`/app/ingredients/:id`) — Icon: `FlaskConical`
  - Section 2: Intelligent Features
    - *Product Comparison* (`/app/comparison`) — Icon: `Scale`
    - *Healthier Alternatives* (`/app/alternatives/:id`) — Icon: `Sparkles`
    - *AI Food Assistant* (`/app/assistant`) — Icon: `Bot`
  - Section 3: Records & Research
    - *Scan History* (`/app/history`) — Icon: `History`
    - *Saved Products* (`/app/saved`) — Icon: `Bookmark`
    - *AI Insights* (`/app/insights`) — Icon: `BrainCircuit`
  - Section 4: Account
    - *Profile* (`/app/profile`) — Icon: `User`
    - *Settings* (`/app/settings`) — Icon: `Settings`
- **Application Header:** Active breadcrumbs, global quick-barcode search input, active product switcher chip, notification bell with unread count, and user avatar dropdown menu (*Profile*, *Switch Theme*, *Sign Out*).

### 3.3 Administrative Navigation
- Isolated administrative sidebar with amber/slate security badges:
  - *Governance Overview* (`/admin/overview`) — Icon: `ShieldAlert`
  - *User Management* (`/admin/users`) — Icon: `Users`
  - *Product Audit* (`/admin/products`) — Icon: `Package`
  - *Telemetry & Analytics* (`/admin/analytics`) — Icon: `BarChart3`
  - *ML Model Registry* (`/admin/ml-monitor`) — Icon: `Cpu`
  - *Return to User App* (`/app/dashboard`) — Icon: `ArrowLeft`

---

## 4. Component Hierarchy & Composition Model

```
<App>
 ├── <AuthProvider>           // Manages JWT access token in memory & silent refresh
 │    └── <AppProvider>       // Manages product focus, toasts, UI state
 │         └── <Router>
 │              ├── <PublicLayout>
 │              │    ├── <Navbar />
 │              │    ├── <Outlet /> (LandingPage, AboutPage, FeaturesPage)
 │              │    └── <Footer />
 │              │
 │              ├── <AuthLayout>
 │              │    └── <Outlet /> (LoginPage, RegisterPage, ForgotPasswordPage, etc.)
 │              │
 │              ├── <ProtectedRoute>
 │              │    └── <AppLayout>
 │              │         ├── <Sidebar />
 │              │         ├── <Header />
 │              │         │    ├── <Breadcrumb />
 │              │         │    ├── <GlobalSearchBar />
 │              │         │    └── <UserMenu />
 │              │         └── <main>
 │              │              └── <Outlet /> (Dashboard, Scanner, Analysis, etc.)
 │              │
 │              └── <AdminRoute>
 │                   └── <AdminLayout>
 │                        ├── <AdminSidebar />
 │                        ├── <AdminHeader />
 │                        └── <main>
 │                             └── <Outlet /> (AdminOverview, AdminUsers, etc.)
```

---

## 5. Frontend Folder & File Structure

Strictly conforms to the approved specification in `FOLDER_STRUCTURE.md`:

```
frontend/
├── public/
│   ├── favicon.ico
│   ├── manifest.json
│   └── robots.txt
├── src/
│   ├── assets/
│   │   ├── images/
│   │   └── icons/
│   ├── components/
│   │   ├── ui/                        # Reusable presentation primitives
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Toast.tsx
│   │   │   ├── Tooltip.tsx
│   │   │   ├── Alert.tsx
│   │   │   ├── Dropdown.tsx
│   │   │   ├── Table.tsx
│   │   │   ├── Skeleton.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── ErrorState.tsx
│   │   │   ├── ProgressBar.tsx
│   │   │   ├── Tabs.tsx
│   │   │   ├── Avatar.tsx
│   │   │   └── Spinner.tsx
│   │   ├── layout/                    # Layout shells
│   │   │   ├── AppLayout.tsx
│   │   │   ├── PublicLayout.tsx
│   │   │   ├── AuthLayout.tsx
│   │   │   ├── AdminLayout.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   └── Footer.tsx
│   │   ├── guards/                    # Route security wrappers
│   │   │   ├── ProtectedRoute.tsx
│   │   │   └── AdminRoute.tsx
│   │   └── features/                  # Domain-specific feature modules
│   │       ├── scanner/
│   │       │   ├── CameraViewfinder.tsx
│   │       │   ├── BarcodeScanner.tsx
│   │       │   ├── QRScanner.tsx
│   │       │   ├── ManualBarcodeInput.tsx
│   │       │   └── LabelImageUploader.tsx
│   │       ├── nutrition/
│   │       │   ├── NutritionGrid.tsx
│   │       │   ├── MacronutrientDonut.tsx
│   │       │   └── DailyValueBars.tsx
│   │       ├── ingredients/
│   │       │   ├── IngredientList.tsx
│   │       │   ├── AdditiveBadge.tsx
│   │       │   ├── AdditiveDetailDrawer.tsx
│   │       │   └── AllergenBanner.tsx
│   │       ├── workflow/
│   │       │   └── WorkflowPipelineVisualizer.tsx
│   │       ├── expert_system/
│   │       │   └── ExpertSystemPanel.tsx
│   │       ├── ml/
│   │       │   ├── ClassificationCard.tsx
│   │       │   ├── ModelMetricsTable.tsx
│   │       │   ├── ConfusionMatrixHeatmap.tsx
│   │       │   ├── ROCCurves.tsx
│   │       │   ├── RegressionScatterPlot.tsx
│   │       │   ├── ClusteringScatterPlot.tsx
│   │       │   ├── SHAPWaterfallPlot.tsx
│   │       │   └── SHAPFeatureImportanceBar.tsx
│   │       ├── comparison/
│   │       │   ├── ComparisonMatrixTable.tsx
│   │       │   └── NutritionalRadarChart.tsx
│   │       ├── alternatives/
│   │       │   ├── AlternativeProductCard.tsx
│   │       │   └── SearchAlgorithmInspector.tsx
│   │       └── assistant/
│   │           ├── ChatThread.tsx
│   │           ├── ChatMessage.tsx
│   │           ├── SuggestedPrompts.tsx
│   │           └── ChatInput.tsx
│   ├── config/
│   │   ├── api.config.ts
│   │   ├── routes.ts
│   │   ├── constants.ts
│   │   └── design-tokens.ts
│   ├── context/
│   │   ├── AuthContext.tsx
│   │   └── AppContext.tsx
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useProduct.ts
│   │   ├── useScanner.ts
│   │   ├── useNutrition.ts
│   │   ├── useClassification.ts
│   │   ├── useComparison.ts
│   │   ├── useRecommendations.ts
│   │   └── useChat.ts
│   ├── services/
│   │   ├── api.ts                     # Central Axios client with silent refresh
│   │   ├── auth.service.ts
│   │   ├── product.service.ts
│   │   ├── scanner.service.ts
│   │   ├── ocr.service.ts
│   │   ├── nutrition.service.ts
│   │   ├── ingredient.service.ts
│   │   ├── classification.service.ts
│   │   ├── comparison.service.ts
│   │   ├── recommendation.service.ts
│   │   ├── assistant.service.ts
│   │   ├── dashboard.service.ts
│   │   ├── history.service.ts
│   │   ├── saved.service.ts
│   │   ├── experiment.service.ts
│   │   └── admin.service.ts
│   ├── types/
│   │   ├── api.types.ts
│   │   ├── auth.types.ts
│   │   ├── product.types.ts
│   │   ├── nutrition.types.ts
│   │   ├── ingredient.types.ts
│   │   ├── ml.types.ts
│   │   ├── chat.types.ts
│   │   └── admin.types.ts
│   ├── utils/
│   │   ├── formatters.ts
│   │   ├── validators.ts
│   │   ├── nutrition.utils.ts
│   │   └── chart.utils.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## 6. Design System & Reusable UI Primitives

The visual design communicates scientific rigor, trustworthiness, and modern aesthetics.

### Color Tokens Matrix

| Semantic Token | Hex Code | Purpose & Usage |
|---|---|---|
| `primary-900` | `#14532d` | Deep forest green; primary brand identity, active sidebar states |
| `primary-600` | `#16a34a` | Fresh leaf green; primary buttons, success badges, Grade A indicators |
| `primary-100` | `#dcfce7` | Soft mint; alert backgrounds, card accents |
| `slate-900` | `#0f172a` | Dark charcoal; primary body typography, headings |
| `slate-500` | `#64748b` | Muted slate; secondary labels, helper descriptions, table headers |
| `slate-50` | `#f8fafc` | Canvas background; clean, distraction-free neutral backdrop |
| `amber-500` | `#f59e0b` | Cautionary indicators, Grade C/D, moderate sugar/sodium warnings |
| `rose-600` | `#e11d48` | High risk indicators, Grade E, allergen alerts, destructive actions |

### Standard Reusable Components
1. **`Button`:** Supports `size` (`sm`, `md`, `lg`), `variant` (`primary`, `secondary`, `outline`, `ghost`, `danger`), loading spinner animation, and accessible `aria-disabled` handling.
2. **`Input`:** Controlled component with integrated label, leading icon slot, clear button, helper text, and Zod validation error presentation.
3. **`Card`:** Elevated or outlined container surface with modular slots (`CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`).
4. **`Badge`:** Color-coded chip for NutriScore grades (`A` to `E`), source tags (`Verified`, `OCR`, `ML-Predicted`), and allergen types.
5. **`Modal`:** Focus-trapped dialog rendered via React Portal, listening to `Escape` key and backdrop dismissal.
6. **`Toast`:** Context-driven notification queue for transient feedback (`success`, `error`, `warning`, `info`).

---

## 7. Authentication & Session Integration

Implements the hardened in-memory dual-token architecture specified in `AUTHENTICATION_AND_SECURITY.md`:

```
+-------------------------------------------------------------------------------------------------+
|                                 AUTHENTICATION SESSION LIFECYCLE                                |
+-------------------------------------------------------------------------------------------------+
|                                                                                                 |
|   1. LOGIN:                                                                                     |
|      POST /api/v1/auth/login                                                                    |
|      Response: Body -> { access_token (15 min) }                                                |
|                Set-Cookie -> refresh_token=... (HttpOnly, Secure, SameSite=Lax, Path=/api/v1/auth) |
|      Client: Stores access_token in AuthContext state (volatile RAM only).                      |
|                                                                                                 |
|   2. NORMAL REQUEST:                                                                            |
|      GET /api/v1/products/...                                                                   |
|      Axios Interceptor: Adds "Authorization: Bearer <in_memory_access_token>"                   |
|                                                                                                 |
|   3. TOKEN EXPIRATION (Silent Refresh):                                                        |
|      Server returns 401 Unauthorized                                                            |
|      Axios Response Interceptor:                                                                |
|      - Pauses all pending requests in an internal queue.                                        |
|      - Calls POST /api/v1/auth/refresh (browser automatically attaches refresh_token cookie).   |
|      - Server responds with fresh access_token.                                                 |
|      - Interceptor updates AuthContext memory state and replays queued requests.                |
|                                                                                                 |
|   4. HARD REFRESH / NEW TAB:                                                                    |
|      App mounts with empty RAM state. AuthContext immediately calls POST /auth/refresh.         |
|      If refresh_token cookie is valid, session hydates smoothly without forcing re-login.       |
|                                                                                                 |
|   5. LOGOUT:                                                                                    |
|      POST /api/v1/auth/logout -> Server revokes token in DB/Redis and wipes cookie.            |
|      Client: Clears in-memory token, resets user state, navigates to /login.                    |
+-------------------------------------------------------------------------------------------------+
```

---

## 8. User Dashboard Architecture

**Location:** `src/pages/app/DashboardPage.tsx`  
**API Endpoints:** `/api/v1/dashboard/summary`, `/api/v1/dashboard/recent-scans`, `/api/v1/dashboard/activity`, `/api/v1/dashboard/category-distribution`

### Dashboard Layout Modules
1. **Metric Overview Cards:**
   - Total Scans Count (with delta percentage from previous week).
   - Products Analyzed (differentiating verified vs OCR).
   - Saved Products in Bookmarks.
   - Comparisons Performed.
2. **Scanning Activity Timeline (Plotly.js):** Interactive spline line chart displaying scanning frequency over a 30-day window.
3. **Scanned Category Distribution (Plotly.js):** Donut chart showing category breakdown (Beverages, Cereals, Dairy, Snacks) with NutriScore average by category.
4. **Recent Scans Feed:** Horizontal scrollable card feed displaying recently evaluated items with rapid-action links to re-open analysis.
5. **Quick Healthier Recommendations Carousel:** Highlighting recently discovered Grade A/B alternatives.

---

## 9. Multimodal Smart Scanner (QR, Barcode, OCR)

**Location:** `src/pages/app/ScannerPage.tsx`  
**API Endpoints:** `GET /api/v1/products/lookup?barcode=...`, `POST /api/v1/scanner/qr`, `POST /api/v1/scanner/ocr`

The scanner features a segmented tab strip supporting four ingestion modalities:

```
[Tab 1: Live Barcode Camera] | [Tab 2: Live QR Camera] | [Tab 3: Upload Label Image (OCR)] | [Tab 4: Manual Barcode]
```

### Technical Workflow
- **Camera Viewfinder:** Built with `@zxing/browser` leveraging `BrowserMultiFormatReader`. Handles video stream constraint negotiations, camera switching (front vs rear environment camera), and boundary bounding boxes.
- **Permission & Security Handling:** Displays actionable instruction states when camera permissions are denied or if accessed in an unencrypted (non-HTTPS) context.
- **Label Image OCR Upload:** Supports drag-and-drop packaging photo uploads (`.jpg`, `.png`, `.webp` up to 10MB). Visualizes upload and extraction progress stages, followed by an interactive table allowing users to review and verify extracted nutritional text before triggering ML classification.
- **Immediate Scan Result Modal:** Displays scanned barcode, detected product title, brand, and matched source before transitioning to the complete product analysis view.

---

## 10. Product Analysis Dashboard

**Location:** `src/pages/app/AnalysisPage.tsx`  
**API Endpoints:** `GET /api/v1/products/{id}/full`, `POST /api/v1/classification/predict`

The flagship analysis page consolidates all analytical dimensions:
1. **Hero Header:** High-resolution product image, declared title, manufacturer brand, barcode pill, statutory data source badge, and completeness score progress ring.
2. **Data Basis Toggle:** Switch all quantitative tables and visualizations seamlessly between *Per 100g / 100ml* and *Per Serving*.
3. **Nutritional Quality Classification (Official Nutri-Score vs. ML Model):**
   - **Methodological Distinction in UI:**
     - *Official Nutri-Score (2023 Revised Algorithm by Santé Publique France):* Deterministic points formula ($\text{Score} = N - P$) evaluated per $100\text{g}$ (solids) or $100\text{ml}$ (beverages):
       - *General Foods:* $N$ ($0\text{--}55$ points max) = Energy ($0\text{--}10$), Saturated fatty acids ($0\text{--}10$), Sugars ($0\text{--}15$ via revised Sugar Ib scale), Salt ($0\text{--}20$ via direct salt scale); $P$ ($0\text{--}17$ points max) = Fruit/veg/legumes ($0\text{--}5$), Fiber ($0\text{--}5$), Protein ($0\text{--}7$). Includes protein cap if $N \ge 11$ unless fruit/veg points $\ge 5$.
       - *Category-Specific Grids:* Beverages (only plain water is Class A, non-nutritive sweeteners add 4 negative points), Cheeses (protein exemption from cap), Added Fats/Oils/Nuts/Seeds (scored on $\text{SatFat}/\text{TotalFat}$ ratio), and Red Meat (protein capped at 2 points).
       - *Solid Food Boundaries:* $\text{Score} \le 0 \rightarrow \mathbf{A}$, $1\text{--}2 \rightarrow \mathbf{B}$, $3\text{--}10 \rightarrow \mathbf{C}$, $11\text{--}18 \rightarrow \mathbf{D}$, $\ge 19 \rightarrow \mathbf{E}$.
       - *Beverage Boundaries:* Exclusively Plain Water $\rightarrow \mathbf{A}$, $\text{Score} \le 2 \rightarrow \mathbf{B}$, $3\text{--}6 \rightarrow \mathbf{C}$, $7\text{--}9 \rightarrow \mathbf{D}$, $\ge 10 \rightarrow \mathbf{E}$.
       - Rendered with a verified green badge and tooltip: *"Official Santé Publique France Technical Algorithm (2023 Revision)"*.
     - *NutriScan AI Model Prediction (Supervised Multiclass Ensemble):* An inductive statistical classification predicted from continuous nutritional feature vectors by the production ensemble model (Random Forest / Stacking Classifier). Rendered with predicted class probability distribution (e.g. $P(A)=0.02, P(B)=0.05, P(C)=0.88, P(D)=0.04, P(E)=0.01$), model version tag, confidence score, and local SHAP feature attributions.
     - **Integrity Rule:** The UI never conflates the deterministic regulatory Nutri-Score with the statistical ML prediction. If declared label data lacks fruit/vegetable percentages, the official score is marked *"Official Nutri-Score Incomplete"*, while the ML model provides an inductive classification based on declared macronutrients.
4. **Multi-Section Analysis Panels:**
   - Section A: Nutritional Breakdown & Daily Value benchmarks.
   - Section B: Ingredient Intelligence & Additive Safety profiling.
   - Section C: Intelligent Processing Pipeline Visualizer & Expert Rules.
   - Section D: Explainable AI (SHAP Waterfall and Feature Contributions).
   - Section E: Healthier Alternative Recommendations.

---

## 11. Scientific Nutrition Data Visualizations

**Components:** `src/components/features/nutrition/`

1. **Macronutrient Caloric Donut (`MacronutrientDonut.tsx`):**
   - Built with Plotly.js.
   - Decomposes energy density: Carbohydrates ($4\text{ kcal/g}$), Protein ($4\text{ kcal/g}$), Fat ($9\text{ kcal/g}$).
   - Highlights free simple sugars as a nested proportion of total carbohydrates.
2. **Daily Reference Value Indicators (`DailyValueBars.tsx`):**
   - Horizontal progress bars benchmarked against standard adult Daily Values ($2,000\text{ kcal}$ reference diet).
   - Color-ramps: Emerald ($<15\%\text{ DV}$), Amber ($15\%\text{--}30\%\text{ DV}$), Crimson ($>30\%\text{ DV}$).
3. **Missing Data Defense:**
   - Any absent nutritional metric (e.g. unstated trans fats or dietary fiber) displays an explicit *"Not Available"* badge with a tooltip explaining that the manufacturer omitted this declaration. Values are **never** rendered as `0g`.

---

## 12. Ingredient & Chemical Additive Intelligence

**Components:** `src/components/features/ingredients/`  
**API Endpoints:** `GET /api/v1/ingredients/{productId}`, `GET /api/v1/ingredients/{productId}/additives`, `GET /api/v1/ingredients/{productId}/allergens`

1. **Declared Ingredient Text:** Renders the full packaging ingredient statement with dynamic inline highlighting for identified chemical additives and declared allergens.
2. **Additive Safety Matrix (`AdditiveBadge.tsx`, `AdditiveDetailDrawer.tsx`):**
   - Identifies functional classes: Preservatives, Sweeteners, Artificial Colors, Emulsifiers, Flavor Enhancers, Antioxidants.
   - Maps international codes: INS (International Numbering System) and European E-numbers (e.g. INS 322 / E322 Lecithin).
   - Expandable slide-out drawer presenting evidence-based regulatory evaluations from international bodies (EFSA, US FDA, FSSAI), avoiding unscientific alarmism.
3. **Statutory Allergen Alert Banner (`AllergenBanner.tsx`):**
   - High-contrast alert identifying presence of statutory allergens: Gluten, Peanuts, Tree Nuts, Dairy/Milk, Eggs, Soy, Crustaceans, Fish, Sesame.

---

## 13. Intelligent-Agent Workflow & Rule-Based Expert System

**Components:** `src/components/features/workflow/`, `src/components/features/expert_system/`  
**API Endpoints:** `GET /api/v1/nutrition/{productId}/analysis`, `GET /api/v1/nutrition/{productId}/expert-rules`

### 13.1 Intelligent Agent Workflow Visualizer (`WorkflowPipelineVisualizer.tsx`)
Visualizes the intelligent agent paradigm: the system as a goal-directed entity executing a 10-stage perception-reasoning-action pipeline:

```
[Stage 1: Ingestion] -> [Stage 2: Identification] -> [Stage 3: OFF Retrieval] -> [Stage 4: OCR Extraction]
         -> [Stage 5: Normalization] -> [Stage 6: Additive Parsing] -> [Stage 7: Expert Rules]
         -> [Stage 8: ML Classification] -> [Stage 9: SHAP Explainability] -> [Stage 10: Recommendation Search]
```
- Interactive stepper showing completed, active, and pending stages with elapsed processing timestamps.

### 13.2 Rule-Based Expert System (`ExpertSystemPanel.tsx`)
Separates deterministic regulatory rules from probabilistic ML outputs. Renders triggered observation cards with exact units, reference bases, regulatory citations, and product scope:

| Rule Identifier | Technical Threshold & Reference Basis | Regulatory Standard & Origin | Applicable Categories | Clinical / Nutritional Rationale |
|---|---|---|---|---|
| **`RULE-01: HIGH_SUGAR`** | Total sugars $> 22.5\text{g} / 100\text{g}$ (solids) or $> 11.25\text{g} / 100\text{ml}$ (liquids) | UK Food Standards Agency (FSA) Front-of-Pack Traffic Light Guidance (2016); WHO Europe Nutrient Profile Model (2023) | All packaged foods and beverages (excluding 100% whole fresh fruits/vegetables) | Flags excessive free simple sugars; correlates with dental caries, insulin resistance, and pediatric obesity. |
| **`RULE-02: HIGH_SODIUM`** | Sodium $> 600\text{mg} / 100\text{g}$ ($\text{Salt} > 1.5\text{g}$) for solids; Sodium $> 300\text{mg} / 100\text{ml}$ ($\text{Salt} > 0.75\text{g}$) for liquids | UK FSA Traffic Light Guidance; WHO Global Sodium Benchmarks for Processed Foods (2021) | All processed, savory, and canned foods | Highlights cardiovascular hypertension risk factor and arterial stiffness risk. |
| **`RULE-03: HIGH_SAT_FAT`** | Saturated fatty acids $> 5.0\text{g} / 100\text{g}$ (solids) or $> 2.5\text{g} / 100\text{ml}$ (liquids) | UK FSA Traffic Light Guidance; Regulation (EC) No 1924/2006 | All packaged foods (excluding 100% culinary vegetable oils) | High saturated fat raises low-density lipoprotein (LDL) cholesterol. |
| **`RULE-04: TRANS_FAT_ALERT`**| Trans fatty acids $> 2\%$ by mass of total oils/fats in the product | FSSAI Food Safety and Standards (Prohibition and Restrictions on Sales) Regulations (2021); WHO REPLACE | Formulated packaged foods, baked goods, shortenings containing oils/fats | Limits industrial trans-fatty acids to 2% of total fat mass per FSSAI Jan 2022 mandate; does not apply a misleading universal 0.1g/100g threshold. |
| **`RULE-05: ALLERGEN_DECLARED`**| Positive text or regex match against 14 statutory allergen classes | European Union Food Information for Consumers (EU FIC) Regulation No 1169/2011; US FALCPA / FASTER Act | All packaged foods containing declared allergens | Severe immediate hypersensitivity risk (anaphylaxis) in allergic consumers. |
| **`RULE-06: SWEETENER_DETECTED`**| Presence of approved intense non-nutritive sweeteners: INS 950 (Acesulfame K), INS 951 (Aspartame), INS 954 (Saccharin), INS 955 (Sucralose), INS 960 (Steviol) | FSSAI Labelling Regulations; EFSA Regulation (EC) No 1333/2008 | Low-calorie beverages, confectionery, tabletop sweeteners | Neutral consumer information for dietary management and diabetic awareness; does not imply established toxicity or safety violation. |
| **`RULE-07: INCOMPLETE_LABEL`**| Calculated data completeness metric $< 0.60$ ($< 60\%$ expected nutritional fields declared) | Project-Defined Internal Data-Quality Heuristic (informed by Codex CAC/GL 2-1985 guidelines) | All scanned food products | Flags partial manufacturer declarations (explicitly noted as a project heuristic, not a Codex statutory mandate). |

---

## 14. Side-by-Side Product Comparison

**Location:** `src/pages/app/ComparisonPage.tsx`  
**API Endpoints:** `POST /api/v1/comparison/`, `GET /api/v1/comparison/{id}`, `GET /api/v1/comparison/history`

1. **Multi-Product Grid:** Allows users to add up to 4 products simultaneously via autocomplete search.
2. **Comparison Matrix Table (`ComparisonMatrixTable.tsx`):** Sticky column comparison detailing Calories, Macronutrients, NutriScore, Additive Counts, and Allergen status with color-coded comparative advantage indicators.
3. **Nutritional Radar Chart (`NutritionalRadarChart.tsx`):** Plotly multi-series radar chart overlaying normalized nutritional footprints (Sugar, Sodium, Saturated Fat, Protein, Fiber).
4. **Plain-Language Differential Synthesis:** Explanatory text summarizing trade-offs (e.g. *"Product A has 35% less sugar than Product B, but contains 2x more sodium"*). Never makes sweeping unconditional claims.

---

## 15. Healthier Alternative Recommendation Engine

**Location:** `src/pages/app/AlternativesPage.tsx`  
**API Endpoints:** `POST /api/v1/recommendations/alternatives`, `GET /api/v1/recommendations/{id}/better`

### 15.1 Production Engine: Multi-Criteria Filtering & Ranking
In the production user workflow, recommendations are generated using **Nutritional Multi-Criteria Filtering and Pareto-Optimized Distance Ranking**:
1. **Hard Feasibility Constraints:**
   - Exact or compatible category taxonomy match ($\text{Category}(P) = \text{Category}(P_{\text{ref}})$).
   - User threshold sliders: $\text{Sugar} \le \text{MaxSugar}$, $\text{Sodium} \le \text{MaxSodium}$, $\text{Protein} \ge \text{MinProtein}$.
   - Grade improvement condition: $\text{NutriScoreGrade}(P) < \text{NutriScoreGrade}(P_{\text{ref}})$.
2. **Multi-Criteria Distance Ranking:** Filtered candidates are ranked by weighted nutritional distance to an optimal target vector $\mathbf{v}^*$ (low sugar/sodium, high protein/fiber), returning results in sub-millisecond database queries.
3. **Alternative Product Cards (`AlternativeProductCard.tsx`):**
   - Highlights nutritional improvement deltas with visual pill chips (e.g. `"-14g Sugar"`, `"+5g Fiber"`).
   - Shows predicted NutriScore grade advancement (e.g. `Grade D → Grade B`).

---

## 16. Academic Graph Search Experiment (A*, UCS, Greedy Best-First)

**Component:** `src/components/features/alternatives/SearchAlgorithmInspector.tsx`

To demonstrate AIML search concepts in practice, the alternative recommendation view includes an expandable **Academic Search Inspector** detailing the traversal algorithm used by the backend to identify candidate substitutes:

### 16.1 Formal Search Formulation & Edge Definitions
1. **Graph Nodes:** Packaged food products $P_i \in \mathcal{P}$ defined by their continuous normalized nutritional vectors $\mathbf{v}(P_i) = [\bar{E}, \bar{F}_{\text{sat}}, \bar{S}, \bar{N}_{\text{sod}}, \bar{P}_{\text{prot}}, \bar{F}_{\text{fib}}]$.
2. **Graph Edges:** An undirected edge $e(P_i, P_j)$ exists between two products if and only if they share a taxonomic category relationship (e.g., identical `pnns_groups_2` sub-category or sibling sub-categories within `pnns_groups_1`).
3. **Edge Weight (Step Cost $c(P_i, P_j)$):** Quantifies consumer category and brand switching friction:
   $$c(P_i, P_j) = w_{\text{cat}} \cdot d_{\text{tax}}(P_i, P_j) + w_{\text{brand}} \cdot \mathbb{I}(\text{Brand}(P_i) \neq \text{Brand}(P_j))$$
4. **Path Cost Function $g(n)$:** Cumulative transition friction from reference product $P_0$ along the traversal path to candidate $P_n$.
5. **Heuristic Function $h(n)$:** Euclidean metric estimating nutritional distance to the ideal target nutritional vector $\mathbf{v}^*$ (Grade A profile: zero free sugar, low sodium, low sat fat, high protein/fiber):
   $$h(n) = \sqrt{ \sum_{j \in \text{harmful}} w_j \max(0, v_j(P_n) - v_j^*)^2 + \sum_{k \in \text{beneficial}} w_k \max(0, v_k^* - v_k(P_n))^2 }$$
6. **Total Evaluation Function:** $f(n) = g(n) + h(n)$.

### 16.2 Heuristic Admissibility Reassessment & Technical Decision
- **Theoretical Limitation:** In continuous geometric Euclidean space, straight-line distance is guaranteed to be admissible ($h(n) \le h^*(n)$). However, in a **discrete product catalog with non-Euclidean category transition costs**, establishing a formal mathematical proof of strict admissibility across all catalog transitions cannot be guaranteed without arbitrary scaling constants, because the discrete catalog topology does not permit continuous straight-line transitions between arbitrary discrete products.
- **Architectural Decision:** Because strict admissibility cannot be mathematically guaranteed across arbitrary discrete catalog distributions, A* search is deployed as an **academic exploratory experiment** to benchmark path costs and candidate expansions against **Uniform Cost Search (UCS, $h=0$)** and **Greedy Best-First Search ($f=h$)**, while production user-facing recommendations rely on robust Multi-Criteria Filtering and Ranking.

### 16.3 Frontend Search Inspector Visuals
The `SearchAlgorithmInspector.tsx` renders real trace data returned in `search_metadata` (`POST /api/v1/recommendations/alternatives`): algorithm name, total nodes evaluated, path cost $g(n)$, heuristic estimate $h(n)$, composite evaluation $f(n)$, search duration in milliseconds, and target nutritional benchmarks.

---

## 17. Multiclass Classification & Ensemble Learning Visualization

**Component:** `src/components/features/ml/ClassificationCard.tsx`, `ModelMetricsTable.tsx`  
**API Endpoints:** `GET /api/v1/classification/models`, `GET /api/v1/classification/models/{modelName}/performance`

1. **Product-Level Classification View:**
   - Predicts NutriScore grade ($A, B, C, D, E$).
   - Displays predicted probability distribution bar chart across all 5 discrete classes.
   - Highlights model confidence (e.g. $94.2\%$).
2. **Model Comparison Matrix:**
   - Benchmarks all 9 algorithms evaluated in `ML_EXPERIMENTATION_PLAN.md`:
     1. Logistic Regression
     2. Decision Tree
     3. Support Vector Machine (SVM)
     4. K-Nearest Neighbors (KNN)
     5. Gaussian Naive Bayes
     6. Random Forest
     7. Voting Classifier (Ensemble)
     8. Stacking Classifier (Ensemble with Logistic Meta-Learner)
     9. AdaBoost (Ensemble)
   - Displays real backend experiment metrics: Accuracy, Macro-Precision, Macro-Recall, Macro-F1, and ROC-AUC.
   - Explicitly designates the active **Production Model**.

---

## 18. Nutritional Value Regression Visualization

**Component:** `src/components/features/ml/RegressionScatterPlot.tsx`  
**Location:** Integrated into `AnalysisPage` (for label validation) and `InsightsPage` (for experiment benchmarking)

### 18.1 Formulation & Target Leakage Prevention
1. **Regression Target:** Continuous energy density per 100g, expressed in $kcal / 100g$ (`energy_kcal_100g`).
2. **Ground Truth:** Declared total caloric energy printed on manufacturer packaging or verified in Open Food Facts ($kcal / 100g$).
3. **Strict Input Feature Set:**
   - `proteins_100g` ($g$)
   - `carbohydrates_100g` ($g$)
   - `sugars_100g` ($g$)
   - `fat_100g` ($g$)
   - `saturated_fat_100g` ($g$)
   - `fiber_100g` ($g$)
   - `sodium_100g` ($mg$)
4. **Target Leakage Risk & Strict Mitigation:**
   - *Leakage Mechanism:* Under the biochemical Atwater general factor system, caloric energy is approximately a linear combination of macronutrients: $\text{Energy} \approx 4 \times \text{Carbs} + 4 \times \text{Protein} + 9 \times \text{Fat} + 2 \times \text{Fiber}$.
   - If any energy-derived column (such as `energy_100g` in $kJ$, `energy-from-fat_100g`, `energy_serving`, or normalized caloric ratios like `protein_to_calorie_ratio` or `fat_to_calorie_ratio`) is included in the feature matrix $\mathbf{X}_{\text{reg}}$, **target leakage** occurs. The model would degenerate into a trivial unit conversion ($1 \text{ kcal} = 4.184 \text{ kJ}$) rather than estimating nutritional composition.
   - *Mitigation:* The regression pipeline strictly excludes all columns with substrings `energy`, `calorie`, `kcal`, or `kj` from the feature matrix $\mathbf{X}_{\text{reg}}$. Derived ratios used for regression are restricted to nutrient-to-nutrient interactions (e.g. `sugar_to_carb_ratio`, `sat_fat_to_total_fat_ratio`).
5. **Evaluation Metrics:**
   - Root Mean Squared Error (RMSE): $\sqrt{\frac{1}{N}\sum(y_i - \hat{y}_i)^2}$
   - Mean Absolute Error (MAE): $\frac{1}{N}\sum |y_i - \hat{y}_i|$
   - Coefficient of Determination ($R^2$): $1 - \frac{\sum(y_i - \hat{y}_i)^2}{\sum(y_i - \bar{y})^2}$

### 18.2 Anomaly Screening Calibration & Taxonomy of Discrepancies
1. **Calibration Without Test-Set Leakage:**
   - The anomaly threshold $\tau$ (e.g. $3\sigma_{\text{residual}}$ or the 99th percentile of absolute residuals) is **fitted exclusively on the validation set** during cross-validation.
   - The holdout test set is evaluated out-of-sample with zero threshold recalibration, guaranteeing **zero test-set leakage**.
2. **Taxonomy of Discrepancies:** When an anomaly is detected ($|y_i - \hat{y}_i| > \tau$), the UI details four plausible, evidence-based explanations:
   - *Optical Character Recognition (OCR) Artifacts:* Transposed digits, dropped decimal points ($1.5\text{g}$ scanned as $15\text{g}$), or obscured label typography.
   - *Statutory Rounding Differences:* Legitimate rounding variations permitted under food labelling regulations (e.g., EU FIC 1169/2011 / US FDA rounding rules where nutrients $<0.5\text{g}$ round to $0\text{g}$, and calories round to nearest $1$ or $5\text{ kcal}$).
   - *Database Transmission / Crowdsource Errors:* Typographical entry errors in Open Food Facts records.
   - *Genuine Formulation Discrepancies:* Atypical food matrices, unlisted polyols/sugar alcohols ($2.4\text{ kcal/g}$), organic acids ($3\text{ kcal/g}$), or incorrect declarations.
3. **Strict Compliance Claim Guardrail:** A statistical ML regression residual or anomaly threshold **never** constitutes a definitive finding of statutory non-compliance or legal misbranding. It is presented strictly as an automated **screening flag** indicating that manual label verification is recommended.

### 18.3 UI Visualization
1. **Declared vs. Predicted Energy Scatter Plot (Plotly):** Plots declared energy on the x-axis vs. model-predicted energy on the y-axis, benchmarked against an ideal $45^\circ$ line ($y = x$).
2. **Residual Anomaly Screening Badge:** Products with residuals $|y_i - \hat{y}_i| > \tau_{\text{val}}$ display an amber badge: *"Nutritional Label-Consistency Anomaly Flagged"*, linking to the 4-part discrepancy breakdown.

---

## 19. Unsupervised K-Means Clustering & Segmentation

**Component:** `src/components/features/ml/ClusteringScatterPlot.tsx`  
**Location:** `src/pages/app/InsightsPage.tsx`  
**API Endpoints:** `GET /api/v1/experiments/`

1. **Interactive 2D / 3D Cluster Scatter Plot (Plotly):**
   - Projects packaged food products onto nutritional principal dimensions (Sugar, Sodium, Caloric Density, Saturated Fat).
   - Color-codes emergent clusters (e.g. *Cluster 1: Protein-Dense Staples*, *Cluster 2: High-Sugar Confectionery*, *Cluster 3: Sodium-Heavy Savory Snacks*).
   - Allows users to locate the current product's position relative to its cluster centroid.
2. **Diagnostic Cluster Selection Curves:**
   - **Elbow Curve:** Visualizes inertia reduction across $k \in [2, 15]$ to demonstrate mathematical justification for selected $k$.
   - **Silhouette Score & Davies-Bouldin Index:** Displays mathematical cluster separation metrics.

---

## 20. Explainable AI (XAI) – SHAP Attribution Plots

**Components:** `src/components/features/ml/SHAPWaterfallPlot.tsx`, `SHAPFeatureImportanceBar.tsx`  
**API Endpoints:** `GET /api/v1/classification/{productId}/shap`

Grounds predictions in cooperative game theory to satisfy viva examination and IEEE research requirements:

### 20.1 Multi-Class Alignment & Baseline Mathematical Grounding
1. **Model-Specific Explainer:**
   - **TreeExplainer:** Utilized for tree-based production models (Random Forest, Decision Tree, AdaBoost) to compute exact Shapley values in polynomial time ($O(TLD^2)$).
   - **KernelExplainer:** Model-agnostic fallback for Stacking Ensembles or Support Vector Machines.
2. **Multi-Class SHAP Formulation:**
   - Because NutriScore classification is a 5-class problem ($A, B, C, D, E$), the explainer produces an attribution tensor $\mathbf{\Phi} \in \mathbb{R}^{5 \times D}$, alongside 5 class-specific base expectations $\mathbf{E} = [E_A, E_B, E_C, E_D, E_E]$.
   - **UI Class Alignment:** The waterfall plot defaults strictly to explaining the **predicted class** $k^* = \arg\max_k P(Y=k \mid \mathbf{x})$.
   - **Interactive Class Selector:** Users can toggle between classes (e.g. *"Inspect why this product was NOT classified as Grade A"* or *"Inspect risk factors pushing toward Grade E"*).
3. **Exact Additivity Verification:**
   - The UI displays the base expectation $E[f(x)]$ for the active class.
   - For every feature $i$, the Shapley value $\phi_i$ satisfies exact local accuracy:
     $$f(x) = E[f(x)] + \sum_{i=1}^D \phi_i$$
     Where $f(x)$ is the uncalibrated margin (log-odds) for that class.

### 20.2 Visual Presentations
1. **Interactive SHAP Waterfall Plot (Plotly):** Displays horizontal bars starting at base value $E[f(x)]$. Crimson bars represent risk-escalating nutrient masses (e.g. $+18.4\text{g Sugar}$ pushing toward Grade D); emerald bars represent risk-mitigating features (e.g. $+4.2\text{g Fiber}$).
2. **Global Feature Importance Bar Chart:** Displays mean absolute Shapley values across the training corpus ($\frac{1}{N}\sum |\phi_i|$), ranking features from most influential to least influential.
3. **Plain-Language Narrative Synthesis:** Automatically translates the mathematical attribution vector into natural language:
   > *"This product was predicted as **Grade C** primarily because elevated simple sugars (+18.4g) exerted a strong negative push, counteracting the beneficial contributions of dietary fiber (+4.2g) and low sodium (+85mg)."*

---

## 21. AI Insights & Model Governance Dashboard

**Location:** `src/pages/app/InsightsPage.tsx`  
**API Endpoints:** `GET /api/v1/experiments/`, `GET /api/v1/experiments/production`, `GET /api/v1/experiments/{id}`

Designed specifically for academic evaluation committees and technical viva examinations:
1. **Model Governance Summary:** Production model version, serialization format (`joblib`), training timestamp, and training dataset sample size.
2. **Multi-Class Confusion Matrix Heatmap (Plotly):** Normalized $5 \times 5$ heatmap detailing true vs. predicted grades ($A$ through $E$).
3. **One-vs-Rest (OvR) ROC-AUC Curves (Plotly):** Multi-class receiver operating characteristic curves with annotated class AUC scores.
4. **Cross-Validation Fold Variance Boxplot:** Demonstrates stability across 5-fold Stratified Cross-Validation.
5. **Ablation Study Panel:** Shows impact on F1-score when specific feature groups (e.g. derived ratios, micronutrients) are excluded.

---

## 22. Conversational AI Food Assistant

**Location:** `src/pages/app/AssistantPage.tsx`  
**API Endpoints:** `POST /api/v1/assistant/chat`, `GET /api/v1/assistant/sessions/{id}/history`, `DELETE /api/v1/assistant/sessions/{id}`

1. **Active Product Context Bar:** Shows the currently pinned food product with an instant toggle to switch products or clear context for general nutritional queries.
2. **Conversational Thread (`ChatThread.tsx`, `ChatMessage.tsx`):** Markdown-rendered response bubbles supporting bold emphasis, bullet points, and nutritional data tables.
3. **Contextual Starter Prompts (`SuggestedPrompts.tsx`):** One-click suggested questions tailored to the active product (e.g. *"Is this suitable for a low-sodium diet?"*, *"Explain the role of additive INS 322"*, *"Compare this with standard oatmeal"*).
4. **Chat Input (`ChatInput.tsx`):** Auto-resizing textarea with keyboard submission (`Enter` to send, `Shift+Enter` for newline) and animated typing indicator.

---

## 23. Administrative Portal & Governance

**Location:** `src/pages/admin/`  
**Layout:** `AdminLayout.tsx`  
**Route Guard:** `AdminRoute.tsx` (enforces `user.role === 'admin'`)

1. **Admin Overview (`AdminOverviewPage.tsx`):** KPI cards tracking Total Registered Users, Active Sessions, Total Scans, OCR Processing Success Rate, and Average ML Inference Latency.
2. **User Management (`AdminUsersPage.tsx`):** Searchable, paginated table of registered users with role indicators and account activation/deactivation toggle modals (`PUT /api/v1/admin/users/{id}/status`).
3. **Product Catalog Audit (`AdminProductsPage.tsx`):** Table of catalog entries with filters for Data Source (`open_food_facts`, `ocr`, `manual`) and completeness scores, identifying records requiring manual review (`GET /api/v1/admin/products`).
4. **Application Usage Analytics (`AdminAnalyticsPage.tsx`):** Time-series telemetry displaying daily scans, active users, and API request volume (`GET /api/v1/admin/analytics/usage`).
5. **ML Model Registry & Governance (`AdminMLMonitorPage.tsx`):**
   - Live monitoring of registered models and versions (`GET /api/v1/admin/ml/models`, `GET /api/v1/admin/ml/experiments`).
   - Active production model deployment and rollback controls (`POST /api/v1/admin/ml/models/deploy`). Allows administrators to roll back from a newly deployed model to a previous stable version in the event of inference latency or accuracy drift.

---

## 24. Complete API Endpoint-to-Page Mapping

| Page Component | Route Path | Required API Endpoints | HTTP Method |
|---|---|---|---|
| `LoginPage` | `/login` | `/api/v1/auth/login` | POST |
| `RegisterPage` | `/register` | `/api/v1/auth/register` | POST |
| `EmailVerificationPage`| `/verify-email` | `/api/v1/auth/verify-email` | POST |
| `ForgotPasswordPage` | `/forgot-password` | `/api/v1/auth/forgot-password` | POST |
| `ResetPasswordPage` | `/reset-password` | `/api/v1/auth/reset-password` | POST |
| `DashboardPage` | `/app/dashboard` | `/api/v1/dashboard/summary`<br>`/api/v1/dashboard/recent-scans`<br>`/api/v1/dashboard/activity`<br>`/api/v1/dashboard/category-distribution` | GET |
| `ScannerPage` | `/app/scanner` | `/api/v1/products/lookup?barcode=`<br>`/api/v1/scanner/qr`<br>`/api/v1/scanner/ocr` | GET<br>POST<br>POST |
| `AnalysisPage` | `/app/analysis/:id`| `/api/v1/products/{id}/full`<br>`/api/v1/classification/{id}/prediction`<br>`/api/v1/classification/{id}/shap`<br>`/api/v1/nutrition/{id}/analysis`<br>`/api/v1/nutrition/{id}/expert-rules` | GET<br>GET<br>GET<br>GET<br>GET |
| `IngredientsPage` | `/app/ingredients/:id` | `/api/v1/ingredients/{id}`<br>`/api/v1/ingredients/{id}/additives`<br>`/api/v1/ingredients/{id}/allergens` | GET<br>GET<br>GET |
| `ComparisonPage` | `/app/comparison` | `/api/v1/comparison/`<br>`/api/v1/comparison/{id}`<br>`/api/v1/products/search?q=` | POST<br>GET<br>GET |
| `AlternativesPage` | `/app/alternatives/:id`| `/api/v1/recommendations/alternatives`<br>`/api/v1/recommendations/{id}/better` | POST<br>GET |
| `AssistantPage` | `/app/assistant` | `/api/v1/assistant/chat`<br>`/api/v1/assistant/sessions/{id}/history` | POST<br>GET |
| `HistoryPage` | `/app/history` | `/api/v1/history/scans?page=&limit=` | GET |
| `SavedProductsPage` | `/app/saved` | `/api/v1/saved/?page=&limit=`<br>`/api/v1/saved/{id}` | GET<br>DELETE |
| `InsightsPage` | `/app/insights` | `/api/v1/experiments/`<br>`/api/v1/experiments/production`<br>`/api/v1/classification/models` | GET |
| `ProfilePage` | `/app/profile` | `/api/v1/users/profile`<br>`/api/v1/users/change-password`<br>`/api/v1/users/account` | GET/PUT<br>PUT<br>DELETE |
| `AdminOverviewPage` | `/admin/overview` | `/api/v1/admin/overview`<br>`/api/v1/admin/analytics/usage` | GET |
| `AdminUsersPage` | `/admin/users` | `/api/v1/admin/users?page=&limit=`<br>`/api/v1/admin/users/{id}/status` | GET<br>PUT |
| `AdminProductsPage` | `/admin/products` | `/api/v1/admin/products?page=&limit=` | GET |
| `AdminAnalyticsPage`| `/admin/analytics` | `/api/v1/admin/analytics/usage` | GET |
| `AdminMLMonitorPage` | `/admin/ml-monitor` | `/api/v1/admin/ml/models`<br>`/api/v1/admin/ml/experiments`<br>`/api/v1/admin/ml/models/deploy` | GET<br>GET<br>POST |

---

## 25. Client-Side State Management Strategy

To maintain a lightweight footprint without redundant external libraries (e.g. Redux/Zustand), state is organized into three clean layers:

```
+-------------------------------------------------------------------------------------------------+
|                                    STATE ARCHITECTURE                                           |
+-------------------------------------------------------------------------------------------------+
|  1. GLOBAL AUTH STATE (AuthContext.tsx)                                                         |
|     - accessToken (string | null in RAM - never in localStorage)                                |
|     - user ({ id, email, full_name, role } | null)                                              |
|     - isAuthenticated (boolean)                                                                 |
|     - isLoading (boolean - true during silent refresh hydration)                                |
|                                                                                                 |
|  2. GLOBAL APPLICATION STATE (AppContext.tsx)                                                   |
|     - activeProduct (Product | null - active product context for assistant & analysis)           |
|     - toasts (Array<ToastMessage> - transient alert queue)                                      |
|     - searchFilterState (category, dietary preferences, nutriscore filters)                     |
|                                                                                                 |
|  3. LOCAL & FORM STATE                                                                          |
|     - React Hook Form + Zod: Manages all form input validation without unnecessary re-renders.  |
|     - React Query-like custom hooks (useProduct, useNutrition, useScanner) managing fetch state |
|       (data, isLoading, isError, error, refetch).                                               |
+-------------------------------------------------------------------------------------------------+
```

---

## 26. Global Error Handling & Fallback Strategy

1. **Centralized API Error Mapping:** The Axios interceptor parses standardized error envelopes from `API_DOCUMENTATION.md`:
   ```json
   { "success": false, "error": { "code": "AUTH_001", "message": "Invalid credentials" } }
   ```
   Maps internal error codes to user-friendly toast messages and inline form highlights.
2. **React Error Boundaries (`ErrorState.tsx`):** Encapsulates page views and complex chart components. If Plotly encounters invalid vector inputs or if a component throws a runtime error, a dignified fallback card is rendered with an *"Action Retry"* button without crashing the entire app shell.
3. **Offline & Network Fallbacks:** When device connectivity drops, an ambient banner notifies the user, and operations degrade to offline-cached recent scans.

---

## 27. Responsive Design Matrix & Accessibility (WCAG 2.1 AA)

### 27.1 Breakpoint Responsive Strategy
- **Mobile ($<640\text{px}$):**
  - Navigation: Header hamburger toggles full-height slide-out drawer.
  - Scanner: Viewfinder adapts to vertical phone aspect ratios ($9:16$).
  - Nutrition Tables: Responsive cards with horizontal overflow indicators.
  - Radar Charts: Centered, auto-scaling viewport.
- **Tablet ($640\text{px} - 1024\text{px}$):**
  - 2-column card layouts; compact sidebar.
- **Desktop ($>1024\text{px}$):**
  - Persistent 260px wide sidebar; 3-column dashboard; multi-product comparison grid ($1200\text{px}$ container).

### 27.2 Accessibility Compliance Checklist
- **Contrast Ratios:** Text and semantic badges maintain minimum $4.5:1$ contrast against light backgrounds.
- **Keyboard Navigation:** Full support for `Tab`, `Shift+Tab`, `Enter`, `Space`, and `Escape`.
- **Screen Reader Labels:** All icon buttons (`Lucide`) include explicit `aria-label` tags. Modals set `aria-modal="true"` and manage focus trapping.

---

## 28. Frontend Testing Architecture (Unit, Integration, E2E)

Strictly mirrors `TESTING_STRATEGY.md`:

```
+-------------------------------------------------------------------------------------------------+
|                                     TESTING MATRIX                                              |
+-------------------------------------------------------------------------------------------------+
|  1. UNIT & COMPONENT TESTS (Vitest + React Testing Library)                                     |
|     - Primitives: Button, Input, Modal, Badge, Table, Tabs (100% variant assertion)             |
|     - Feature Widgets: NutritionGrid, AdditiveBadge, ClassificationCard, SHAPWaterfall          |
|     - Assertions verify that missing data explicitly renders "Not Available" (never "0g").      |
|                                                                                                 |
|  2. INTEGRATION TESTS (Vitest + Mock Service Worker)                                            |
|     - api.ts interceptor: Verifies silent 401 token refresh queue replay.                       |
|     - AuthContext: Verifies login, logout, and page-reload session hydration.                   |
|     - MediaDevices: Mocks navigator.mediaDevices.getUserMedia for scanner test suites.          |
|                                                                                                 |
|  3. END-TO-END AUTOMATION (Playwright Headless Suites)                                          |
|     - E2E-001: Registration -> Verification -> Login -> Dashboard.                             |
|     - E2E-002: Barcode video scan simulation -> Product lookup -> Analysis report.             |
|     - E2E-003: Manual barcode input submission.                                                 |
|     - E2E-004: Food label image dropzone upload -> OCR review -> Analysis.                      |
|     - E2E-005: Nutrition unit toggle (100g vs Per Serving re-calculation).                      |
|     - E2E-006: Additive drawer inspection & statutory allergen warnings.                        |
|     - E2E-007: SHAP waterfall plot visualization verification.                                  |
|     - E2E-008: Multi-product comparison & radar chart overlay.                                  |
|     - E2E-009: Healthier alternative filter adjustment & recommendation discovery.              |
|     - E2E-010: Conversational AI food assistant chat with pinned product context.               |
|     - E2E-011: Bookmarking & scan history management.                                           |
|     - E2E-012: Admin dashboard authorization guards and user management modal.                  |
+-------------------------------------------------------------------------------------------------+
```

---

## 29. Phase-Wise Incremental Implementation Roadmap

Development will proceed through 10 strictly sequential phases:

```
[Phase 1: Foundation & UI System]
      |
      v
[Phase 2: Authentication System]
      |
      v
[Phase 3: Landing Page & Dashboard]
      |
      v
[Phase 4: Multimodal Scanner (Camera & OCR)]
      |
      v
[Phase 5: Food Intelligence & Expert Rules]
      |
      v
[Phase 6: ML Classification, Ensembles & SHAP]
      |
      v
[Phase 7: Product Comparison & Search Recommendations]
      |
      v
[Phase 8: AI Food Assistant Chat]
      |
      v
[Phase 9: Administrative Portal & Telemetry]
      |
      v
[Phase 10: End-to-End Integration, Testing & Polish]
```

- Each phase will be implemented, verified against test suites, and reviewed before initiating subsequent phases.
- Zero monolithic code generation: code will be constructed modularly.

---

## 30. Frontend/Backend Dependencies, Gaps & Risk Management

### 30.1 Resolved API Enhancements
1. **Search Algorithm Trace Metadata in Recommendation API:**
   - *Status:* **Resolved & Documented.** `POST /api/v1/recommendations/alternatives` in `API_DOCUMENTATION.md` has been formally updated to return an optional `search_metadata` object (`algorithm_used`, `nodes_evaluated`, `path_cost_g`, `heuristic_cost_h`, `total_cost_f`, `search_latency_ms`). This allows `SearchAlgorithmInspector.tsx` to display live search trace metrics during viva evaluations.
2. **Admin Model Deployment & Rollback Endpoint:**
   - *Status:* **Resolved & Documented.** `POST /api/v1/admin/ml/models/deploy` has been formally added to `API_DOCUMENTATION.md`, enabling administrators to toggle production models or roll back versions in `AdminMLMonitorPage.tsx`.

### 30.2 Hardware & Browser API Operational Risks
1. **Camera API HTTPS Requirement:**
   - *Risk:* Web browsers strictly disable `navigator.mediaDevices.getUserMedia` when loaded over unencrypted HTTP (except on `localhost`).
   - *Mitigation:* The scanner gracefully detects non-secure contexts and displays an immediate fallback to manual barcode entry and image file dropzones.
2. **OCR Processing Latency:**
   - *Risk:* Heavy packaging OCR can take 2–5 seconds on server-side workers.
   - *Mitigation:* The frontend implements an animated multi-stage optical stepper keeping the user informed of extraction progress without UI freezes.

---

## 31. FINAL ARCHITECTURAL DECISIONS AND OPEN RISKS

### 31.1 Final Architectural Decisions Established

```
+-----------------------------------------------------------------------------------------------------------------------+
| Architectural Focus Area     | Formal Architectural Decision & Technical Justification                                |
+------------------------------+-----------------------------------------------------------------------------------------+
| 1. NutriScore Classification | Strictly distinguishes Official Santé Publique France 2023 Revised Algorithm (N - P      |
|                              | deterministic points formula with category-specific grids for general solids, beverages, |
|                              | cheeses, added fats, and red meats; Score <= 0 -> A ... >= 19 -> E) from Supervised      |
|                              | Multiclass ML Predictions (probabilistic ensemble classification predicting Grade A-E   |
|                              | with class confidence and SHAP attribution). Neither is represented as the other.       |
+------------------------------+-----------------------------------------------------------------------------------------+
| 2. Energy Density Regression | Target is declared energy density (energy_kcal_100g). Frame explicitly as an estimation  |
|    & Label Consistency       | and label-consistency anomaly detection experiment because energy is biochemically      |
|                              | determined by macronutrients (Atwater factors 4/4/9/2). Strictly excludes energy columns|
|                              | from X_reg to prevent target leakage. Validates label integrity via residual outliers.  |
+------------------------------+-----------------------------------------------------------------------------------------+
| 3. Expert Rules Engine       | Units, reference bases (per 100g solids vs 100ml liquids), and regulatory origins        |
|                              | explicitly codified. Trans fat rule applies FSSAI 2% limit by mass of total oils/fats   |
|                              | (not an arbitrary 0.1g/100g rule). 60% completeness is defined as a project data heuristic|
|                              | (not Codex). SWEETENER_DETECTED is framed as an informational dietary awareness notice. |
+------------------------------+-----------------------------------------------------------------------------------------+
| 4. Recommendation System     | Production recommendations use Nutritional Multi-Criteria Filtering and Pareto Distance|
|                              | Ranking over indexed PostgreSQL fields for sub-millisecond latency. Graph search        |
|                              | (A*, UCS, Greedy Best-First) is retained as an isolated academic research experiment    |
|                              | in SearchAlgorithmInspector.tsx due to heuristic admissibility limits in discrete graphs.|
+------------------------------+-----------------------------------------------------------------------------------------+
| 5. Explainable AI (SHAP)     | TreeExplainer used for tree-based models; KernelExplainer for ensembles. Visualizes the |
|                              | multi-class attribution tensor corresponding to the predicted class k* by default,     |
|                              | with an interactive class dropdown. Exact additivity f(x) = E[f(x)] + sum(phi) verified.|
+------------------------------+-----------------------------------------------------------------------------------------+
| 6. Admin Telemetry & Rollback| Admin overview, usage telemetry (GET /admin/analytics/usage), and model rollback         |
|                              | (POST /admin/ml/models/deploy) have full backend API support with RBAC, pre-deployment  |
|                              | artifact validation, latency benchmarking, immutable audit logging, and atomic rollback.|
+------------------------------+-----------------------------------------------------------------------------------------+
| 7. Session Cookie Security   | refresh_token cookie strictly configured as SameSite=Lax, HttpOnly=true, Secure=true,    |
|                              | Path=/api/v1/auth, Max-Age=604800 (7 days), ensuring transmission to /refresh & /logout. |
+------------------------------+-----------------------------------------------------------------------------------------+
| 8. Folder & File Structure   | The proposed frontend architecture adheres 100% to FOLDER_STRUCTURE.md without adding    |
|                              | conflicting or unapproved directories.                                                  |
+------------------------------+-----------------------------------------------------------------------------------------+
```

### 31.2 Open Technical Risks & Operational Mitigations

1. **Crowdsourced Open Food Facts Missing Fields:**
   - *Risk:* Crowdsourced products may omit specific micronutrients (fiber, added sugar, sodium).
   - *Decision:* The application computes an explicit `data_completeness_score` and flags omitted fields as *"Not Available"*. Incomplete records are never populated with fabricated zeros or imputed values.
2. **Optical Text Recognition (OCR) Surface Distortion:**
   - *Risk:* Curved cans or wrinkled foil wrappers cause OCR character misreadings.
   - *Decision:* Extracted OCR text is presented in an interactive pre-analysis editing table, giving users an explicit opportunity to review and correct parsed numbers before ML prediction.
3. **Camera Device Enumeration in Mobile Browsers:**
   - *Risk:* Some mobile devices possess multiple rear lenses (wide, ultra-wide, telephoto), causing initial camera selection ambiguity.
   - *Decision:* The `CameraViewfinder` component enumerates all available video input devices via `navigator.mediaDevices.enumerateDevices()` and provides an explicit lens selector toggle.

### 31.3 Authoritative Technical References
1. **Nutri-Score 2023 Technical Specification:** Scientific Committee of the Nutri-Score. (2022). *Update of the Nutri-Score algorithm for general foods and added fats*; (2023). *Update of the Nutri-Score algorithm for beverages*. Santé Publique France.
2. **Food Information to Consumers (FIC):** Regulation (EU) No 1169/2011 of the European Parliament and of the Council on the provision of food information to consumers (nutrition declarations, statutory allergens, rounding guidelines).
3. **FSSAI Trans-Fat Regulation:** Food Safety and Standards Authority of India. (2021). *Food Safety and Standards (Prohibition and Restrictions on Sales) Second Amendment Regulations, 2021* (limiting trans fatty acids to $\le 2\%$ by mass of total oils/fats effective Jan 1, 2022).
4. **WHO Nutrient Profile Models:** World Health Organization. (2021). *WHO Global Sodium Benchmarks for Different Food Categories*; WHO Regional Office for Europe. (2023). *European Regional Nutrient Profile Model (2nd ed.)*.
5. **Explainable AI Foundations:** Lundberg, S. M., & Lee, S. I. (2017). A unified approach to interpreting model predictions. *NeurIPS 2017*, 30, 4765-4774.
6. **Atwater General Factor System:** Merrill, A. L., & Watt, B. K. (1955). *Energy value of foods: basis and derivation*. USDA Handbook No. 74.

---

## Final Instruction Check & Completion

This implementation plan, including all architectural reviews, mathematical formulations, and API mappings, is finalized and ready for execution.  
**In compliance with your explicit instruction, all code generation, Vite initialization, and dependency installation are paused, waiting for your formal review and approval.**
