# NutriScan AI – Comprehensive Testing Strategy

> **Project Title:** An Explainable Machine Learning Framework for Packaged Food Ingredient Analysis, Nutritional Risk Classification and Intelligent Product Recommendation  
> **Document Version:** 1.0.0  
> **Last Updated:** 2026-11-21  
> **Scope:** Unit, Integration, End-to-End, Accessibility, and Security Quality Assurance  

---

## Table of Contents

1. [Quality Assurance Philosophy & Standards](#1-quality-assurance-philosophy--standards)
2. [Testing Technology Stack](#2-testing-technology-stack)
3. [Test Suite Architecture & Directory Layout](#3-test-suite-architecture--directory-layout)
4. [Frontend Unit & Component Testing (Vitest & RTL)](#4-frontend-unit--component-testing-vitest--rtl)
   - [4.1 Design System Primitives](#41-design-system-primitives)
   - [4.2 Authentication & Route Guards](#42-authentication--route-guards)
   - [4.3 Multimodal Scanner Components](#43-multimodal-scanner-components)
   - [4.4 Food Intelligence & Nutrition Visualizers](#44-food-intelligence--nutrition-visualizers)
   - [4.5 Machine Learning & SHAP Charts](#45-machine-learning--shap-charts)
5. [Frontend Integration & Service Layer Testing](#5-frontend-integration--service-layer-testing)
   - [5.1 Centralized Axios Interceptors & Silent Refresh](#51-centralized-axios-interceptors--silent-refresh)
   - [5.2 State Management & Context Providers](#52-state-management--context-providers)
6. [End-to-End (E2E) Browser Testing (Playwright)](#6-end-to-end-e2e-browser-testing-playwright)
   - [6.1 Core Test Scenarios (E2E-001 to E2E-012)](#61-core-test-scenarios-e2e-001-to-e2e-012)
7. [Accessibility (a11y) & Cross-Browser Verification](#7-accessibility-a11y--cross-browser-verification)
8. [Responsive Viewport Testing Matrix](#8-responsive-viewport-testing-matrix)
9. [Mocking Strategy & Fixture Management](#9-mocking-strategy--fixture-management)
10. [Backend & ML Pipeline Testing (pytest)](#10-backend--ml-pipeline-testing-pytest)
11. [Code Coverage Thresholds & CI/CD Gateways](#11-code-coverage-thresholds--cicd-gateways)

---

## 1. Quality Assurance Philosophy & Standards

NutriScan AI bridges academic research and production software engineering. In an AI-powered health and nutritional application, visual bugs, silent data truncation, or faulty token refreshing directly impact user trust and evaluation credibility.

Our testing strategy adheres to the following core tenets:
- **Test User Behavior Over Implementation Details:** Verify what the user sees, interacts with, and experiences, rather than asserting internal React component state.
- **Strict Data Provenance Verification:** Tests must verify that ML predictions, OCR text, and verified label information are rendered with distinct visual identifiers, ensuring unverified information is never misrepresented.
- **Fail Gracefully & Transparently:** When hardware (camera) or external APIs (Open Food Facts) fail, the UI must display meaningful fallback states with actionable instructions.

---

## 2. Testing Technology Stack

| Layer | Tool | Version | Purpose |
|---|---|---|---|
| **Unit & Component Runner** | Vitest | 1.3.x | Fast, Vite-native ESM test runner with instant HMR |
| **Component Testing** | React Testing Library | 14.2.x | User-centric DOM rendering, querying, and assertion |
| **User Event Simulation** | @testing-library/user-event | 14.5.x | Realistic click, type, hover, and keyboard interactions |
| **DOM Assertions** | @testing-library/jest-dom | 6.4.x | Expressive assertions (`toBeInTheDocument`, `toBeDisabled`) |
| **API Network Mocking** | Mock Service Worker (MSW) | 2.2.x | Intercepts HTTP at the network level for resilient integration tests |
| **End-to-End Testing** | Playwright | 1.42.x | Multi-browser headless automation (Chromium, Firefox, WebKit) |
| **Accessibility Testing** | axe-core / vitest-axe | 4.8.x | Automated WCAG 2.1 AA compliance and contrast checks |
| **Backend Testing** | pytest & pytest-asyncio | 8.x / 0.23.x | Asynchronous API endpoint, service, and database testing |
| **Backend HTTP Client** | httpx | 0.27.x | Async ASGI client for testing FastAPI routes in-memory |

---

## 3. Test Suite Architecture & Directory Layout

The testing directory structure strictly mirrors the application architecture outlined in `FOLDER_STRUCTURE.md`:

```
frontend/
├── src/
│   ├── __tests__/
│   │   ├── components/
│   │   │   ├── ui/                    # Primitives (Button, Modal, Input, Badge, etc.)
│   │   │   │   ├── Button.test.tsx
│   │   │   │   ├── Modal.test.tsx
│   │   │   │   ├── Input.test.tsx
│   │   │   │   └── Badge.test.tsx
│   │   │   ├── layout/                # Shells (Sidebar, Header, Layouts)
│   │   │   │   └── Sidebar.test.tsx
│   │   │   └── features/              # Domain components
│   │   │       ├── scanner/           # Viewfinder, Barcode, OCR Upload
│   │   │       │   ├── BarcodeScanner.test.tsx
│   │   │       │   └── LabelUploader.test.tsx
│   │   │       ├── nutrition/         # Macro charts, NutritionGrid
│   │   │       │   └── NutritionGrid.test.tsx
│   │   │       ├── ingredients/       # Additives, Allergens
│   │   │       │   └── AdditiveBadge.test.tsx
│   │   │       ├── ml/                # SHAP, Classification, Confusion Matrix
│   │   │       │   ├── ClassificationCard.test.tsx
│   │   │       │   └── SHAPWaterfall.test.tsx
│   │   │       └── expert_system/     # Rules engine observations
│   │   │           └── ExpertRules.test.tsx
│   │   ├── context/                   # Context integration tests
│   │   │   └── AuthContext.test.tsx
│   │   ├── hooks/                     # Custom hook tests
│   │   │   ├── useAuth.test.ts
│   │   │   └── useProduct.test.ts
│   │   ├── services/                  # API client and interceptor tests
│   │   │   ├── api.test.ts
│   │   │   └── auth.service.test.ts
│   │   └── utils/                     # Formatting and mathematical utilities
│   │       ├── formatters.test.ts
│   │       └── nutrition.utils.test.ts
│   └── mocks/                         # Mock Service Worker handlers & fixtures
│       ├── handlers.ts
│       ├── server.ts
│       └── data/                      # Realistic mock product JSON payloads
│           ├── product-complete.json
│           ├── product-incomplete.json
│           └── ml-prediction.json
│
└── e2e/                               # Playwright End-to-End Scenarios
    ├── auth.spec.ts                   # Registration, login, silent refresh
    ├── scanner.spec.ts                # Camera barcode, manual entry, OCR
    ├── analysis.spec.ts               # Nutrition, additives, SHAP charts
    ├── comparison.spec.ts             # Multi-product comparison & radar
    ├── recommendations.spec.ts        # Healthier alternative discovery
    ├── assistant.spec.ts              # AI food chat conversations
    └── admin.spec.ts                  # Admin dashboard & user management
```

---

## 4. Frontend Unit & Component Testing (Vitest & RTL)

### 4.1 Design System Primitives
- **`Button.test.tsx`:**
  - Renders children correctly.
  - Fires `onClick` handler when clicked.
  - Renders loading spinner and becomes `disabled` when `isLoading={true}`.
  - Applies designated semantic variant classes (`primary`, `secondary`, `danger`).
- **`Input.test.tsx`:**
  - Displays associated label and helper text.
  - Displays error message in red text and sets `aria-invalid="true"` when `error` prop is supplied.
  - Allows text typing and triggers `onChange`.
- **`Modal.test.tsx`:**
  - Renders content inside a portal with `role="dialog"` and `aria-modal="true"`.
  - Dispatches `onClose` when the backdrop is clicked or the Escape key is pressed.
  - Traps keyboard focus within the modal container.
- **`Badge.test.tsx`:**
  - Renders NutriScore grade pills (A: Dark Green, B: Light Green, C: Yellow, D: Orange, E: Red).
  - Renders data source indicators (Verified Label, OCR Extracted, ML Predicted).

### 4.2 Authentication & Route Guards
- **`ProtectedRoute.test.tsx`:**
  - Renders child route element when `isAuthenticated: true`.
  - Redirects to `/login` with `from` location state when unauthenticated.
  - Renders skeleton loader while auth state is initializing (`isLoading: true`).
- **`AdminRoute.test.tsx`:**
  - Renders admin child views when `user.role === 'admin'`.
  - Redirects standard users (`user.role === 'user'`) to `/dashboard` with an access denied toast.

### 4.3 Multimodal Scanner Components
- **`BarcodeScanner.test.tsx`:**
  - Mocks `navigator.mediaDevices.getUserMedia`.
  - Renders video element and scanning boundary guide.
  - Triggers `onScanSuccess` callback with barcode string when ZXing emits a decoded result.
  - Handles `NotAllowedError` camera rejection by displaying permission instruction alert and manual barcode input button.
- **`LabelUploader.test.tsx`:**
  - Accepts image file drag-and-drop (`.jpg`, `.png`, `.webp`).
  - Displays client-side image thumbnail preview.
  - Rejects oversized files (>10MB) or invalid MIME types with user feedback.

### 4.4 Food Intelligence & Nutrition Visualizers
- **`NutritionGrid.test.tsx`:**
  - Correctly renders 10 key nutritional metrics with explicit units ($g$, $mg$, $kcal$).
  - Toggles values between *Per 100g* and *Per Serving* modes.
  - Explicitly displays *"Not Available"* badge for absent nutritional keys; asserts value is not rendered as `0g` or `null`.
- **`AdditiveBadge.test.tsx`:**
  - Categorizes additives into correct badges (Emulsifier, Preservative, Sweetener, Color).
  - Opens `AdditiveDetailDrawer` on click, rendering INS code and regulatory evaluation.
- **`ExpertRules.test.tsx`:**
  - Renders triggered rule cards with threshold comparison (e.g., `Sugar 28g > 22.5g threshold`).
  - Renders reference standard attribution (WHO / UK FSA).

### 4.5 Machine Learning & SHAP Charts
- **`ClassificationCard.test.tsx`:**
  - Displays predicted NutriScore grade, confidence percentage, and model version.
  - Displays notice clarifying that prediction is an ML estimate, not a verified label.
- **`SHAPWaterfall.test.tsx`:**
  - Renders Plotly waterfall visualization with positive (red/risk-increasing) and negative (green/risk-reducing) bars.
  - Renders empty state fallback if SHAP data is unavailable from the API.

---

## 5. Frontend Integration & Service Layer Testing

### 5.1 Centralized Axios Interceptors & Silent Refresh
The API service interceptor (`src/services/api.ts`) is tested using Mock Service Worker (MSW):
1. **Request Authorization Header Injection:** Interceptor attaches `Authorization: Bearer <token>` to outbound requests when token exists in memory.
2. **Silent 401 Refresh Flow:**
   - Interceptor catches a `401 Unauthorized` response.
   - Automatically pauses outgoing requests and dispatches `POST /api/v1/auth/refresh`.
   - On successful refresh, updates memory token and replays the original queued request.
   - On refresh failure (expired cookie), dispatches logout event and redirects to `/login`.

### 5.2 State Management & Context Providers
- **`AuthContext.test.tsx`:**
  - Verifies that initial mount calls `/auth/refresh` silently to restore session.
  - Verifies `login()` updates user state and in-memory token.
  - Verifies `logout()` dispatches API call, wipes memory state, and clears user profile.

---

## 6. End-to-End (E2E) Browser Testing (Playwright)

Playwright runs against the full containerized stack, executing realistic user journeys:

### 6.1 Core Test Scenarios

```
+-----------+------------------------------------+-----------------------------------------------+
| Test ID   | Test Scenario                      | Expected Verification Outcome                 |
+-----------+------------------------------------+-----------------------------------------------+
| E2E-001   | User Registration & Login Flow     | Register account -> Verify -> Login -> Land   |
|           |                                    | on Dashboard with greeting and summary cards  |
+-----------+------------------------------------+-----------------------------------------------+
| E2E-002   | Barcode Camera Scan Simulation     | Frame mock video -> ZXing decodes EAN-13 ->   |
|           |                                    | Product lookup -> Navigate to Analysis page   |
+-----------+------------------------------------+-----------------------------------------------+
| E2E-003   | Manual Barcode Entry Lookup        | Enter "3017620422003" -> Submit -> Instant    |
|           |                                    | redirect to Nutella analysis report           |
+-----------+------------------------------------+-----------------------------------------------+
| E2E-004   | Food Label Image Upload (OCR)      | Drag label image -> OCR loading stepper ->    |
|           |                                    | Review extracted table -> Confirm analysis    |
+-----------+------------------------------------+-----------------------------------------------+
| E2E-005   | Nutrition & Serving Toggle         | Inspect 100g values -> Toggle "Per Serving" ->|
|           |                                    | Values recompute dynamically                  |
+-----------+------------------------------------+-----------------------------------------------+
| E2E-006   | Additive & Allergen Detection      | Inspect product with INS 322 -> Open drawer ->|
|           |                                    | View EFSA summary; assert Allergen banner seen|
+-----------+------------------------------------+-----------------------------------------------+
| E2E-007   | ML Prediction & SHAP Waterfall     | Verify NutriScore grade badge -> Expand XAI   |
|           |                                    | section -> Assert SHAP plot renders bars      |
+-----------+------------------------------------+-----------------------------------------------+
| E2E-008   | Product Comparison Workflow        | Add Product A & B to comparison -> Verify     |
|           |                                    | side-by-side grid and Plotly radar overlay    |
+-----------+------------------------------------+-----------------------------------------------+
| E2E-009   | Healthier Alternative Discovery    | Open alternatives tab -> Adjust Max Sugar to  |
|           |                                    | 5g -> Verify filtered list shows better items |
+-----------+------------------------------------+-----------------------------------------------+
| E2E-010   | AI Food Assistant Chat             | Ask "Is this safe for diabetics?" -> Verify   |
|           |                                    | streaming reply with active product context   |
+-----------+------------------------------------+-----------------------------------------------+
| E2E-011   | Scan History & Saved Products      | Save product -> Navigate to /saved -> Verify  |
|           |                                    | product in list -> Remove item -> Verify empty|
+-----------+------------------------------------+-----------------------------------------------+
| E2E-012   | Admin Portal Role Security         | Login as standard user -> Attempt /admin ->   |
|           |                                    | Redirect to /dashboard; Login as admin -> OK  |
+-----------+------------------------------------+-----------------------------------------------+
```

---

## 7. Accessibility (a11y) & Cross-Browser Verification

- **Automated Axe Audits:** Every primary route is audited via `@axe-core/playwright` for zero critical or serious WCAG 2.1 AA violations.
- **Keyboard Navigability:** Full end-to-end operation using only `Tab`, `Shift+Tab`, `Enter`, `Space`, and `Escape`. Focus indicators (`ring-2 ring-emerald-500`) must remain visible on all interactive elements.
- **Color Contrast:** Text and semantic badges must maintain a minimum contrast ratio of $4.5:1$ against backgrounds ($3:1$ for large text).
- **Cross-Browser Engines:** Playwright matrices validate functionality across Chromium (Chrome/Edge), Firefox, and WebKit (Safari).

---

## 8. Responsive Viewport Testing Matrix

Automated responsive tests assert layout integrity, drawer navigation, and chart scaling across four standard viewports:

| Device Category | Viewport Resolution | Navigation Paradigm | Layout Constraints |
|---|---|---|---|
| **Mobile** | $375 \times 812$ px (iPhone 13) | Slide-out mobile drawer menu | Single-column cards; horizontal scroll for tables |
| **Tablet** | $768 \times 1024$ px (iPad Mini) | Collapsible compact icon sidebar | 2-column card grids; responsive radar charts |
| **Laptop** | $1366 \times 768$ px (Standard) | Full persistent sidebar | 3-column dashboard metrics; full comparison grid |
| **Desktop** | $1920 \times 1080$ px (FHD Monitor)| Full persistent sidebar | Max-width centered container (`max-w-7xl`) |

---

## 9. Mocking Strategy & Fixture Management

### 9.1 Network Mocking with Mock Service Worker (MSW)
For isolated frontend testing without requiring a live backend, MSW intercepts network requests in Node (`setupServer`) and the browser (`setupWorker`):
- `handlers.ts` provides mock responses for all 15 API router namespaces.
- Realistic delay simulation (`delay(150)`) validates UI loading skeletons and spinner states.

### 9.2 Hardware & Browser API Mocking
- **MediaDevices API:** `navigator.mediaDevices.getUserMedia` is mocked with a synthetic video track returning dummy image frames.
- **ResizeObserver / MatchMedia:** Polyfilled in Vitest setup scripts to prevent Plotly chart initialization errors.

---

## 10. Backend & ML Pipeline Testing (pytest)

- **Unit Testing:** Tests individual Pydantic validators, regex additive parsers, and expert rule conditions.
- **Asynchronous Endpoint Testing:** Fast in-memory API testing via `httpx.AsyncClient(app=app)`.
- **Database Rollback Fixture:** Every backend test executes within an isolated PostgreSQL transaction that rolls back upon completion, maintaining a pristine test database.
- **ML Pipeline Determinism:** Asserts that serialized models produce invariant predictions on benchmark test vectors.

---

## 11. Code Coverage Thresholds & CI/CD Gateways

Continuous Integration (GitHub Actions) enforces strict quality gates on every Pull Request:

```
+------------------------------------+-------------------------+
| Test Scope                         | Minimum Target Coverage |
+------------------------------------+-------------------------+
| Services Layer (API clients)       | 85%                     |
| Utility Functions & Formatters     | 90%                     |
| Custom React Hooks                 | 80%                     |
| UI Design System Primitives        | 75%                     |
| Overall Frontend Codebase          | >70%                    |
| Backend Routers & Business Services| >80%                    |
+------------------------------------+-------------------------+
```

Every CI run executes:
1. `npm run lint` & `npm run type-check` (zero TypeScript errors).
2. `npm run test:coverage` (Vitest unit & integration suites).
3. `npm run test:e2e` (Playwright end-to-end suites).
4. `pytest --cov=app` (Backend test suite).
