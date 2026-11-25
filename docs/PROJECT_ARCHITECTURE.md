# NutriScan AI – Project Architecture

> **Project Title:** An Explainable Machine Learning Framework for Packaged Food Ingredient Analysis, Nutritional Risk Classification and Intelligent Product Recommendation  
> **Document Version:** 1.0.0  
> **Last Updated:** 2026-11-21  
> **Target Audience:** College AIML Major Project Evaluation Committee, Viva Examiners, IEEE Research Collaborators, Technical Interviewers  

---

## Table of Contents

1. [Executive Summary & Vision](#1-executive-summary--vision)
2. [Academic & Research Objectives](#2-academic--research-objectives)
3. [System Architecture Overview](#3-system-architecture-overview)
4. [Technology Stack Matrix](#4-technology-stack-matrix)
5. [Component Architecture](#5-component-architecture)
6. [End-to-End Data Flow Architecture](#6-end-to-end-data-flow-architecture)
7. [Explainable AI (XAI) & ML Integration](#7-explainable-ai-xai--ml-integration)
8. [Expert Rules Engine Architecture](#8-expert-rules-engine-architecture)
9. [Product Recommendation & Search Architecture](#9-product-recommendation--search-architecture)
10. [Authentication & Security Architecture](#10-authentication--security-architecture)
11. [External Integration & Fallback Strategy](#11-external-integration--fallback-strategy)
12. [Deployment & Infrastructure Architecture](#12-deployment--infrastructure-architecture)
13. [Scalability, Reliability & Fault Tolerance](#13-scalability-reliability--fault-tolerance)
14. [Known Constraints & Technical Limitations](#14-known-constraints--technical-limitations)

---

## 1. Executive Summary & Vision

Packaged food consumption has experienced exponential growth worldwide. However, consumers frequently struggle to interpret complex nutritional labels, misleading marketing claims, chemical additive codes (INS/E-numbers), and hidden allergens. While existing mobile applications provide basic barcode lookups, they function predominantly as static databases without contextual intelligence, predictive risk analysis, or transparent explainability.

**NutriScan AI** is engineered as an end-to-end food intelligence and nutritional risk classification platform. By unifying modern web technologies, computer vision (optical barcode/QR decoding and optical character recognition), statistical machine learning, explainable artificial intelligence (SHAP), and heuristic search algorithms, NutriScan AI transforms raw packaged food declarations into actionable, scientifically grounded dietary guidance.

### Core Distinctions & Guiding Design Tenets

1. **Information Provenance Integrity:** The platform strictly demarcates:
   - *Retrieved Label Information* (verified from Open Food Facts or verified product databases).
   - *OCR-Extracted Information* (parsed with associated optical confidence intervals).
   - *ML-Predicted Nutritional Scores* (probabilistic classifications accompanied by confidence metrics and SHAP attribution).
   - *Rule-Based Heuristic Flags* (deterministic screening based on established regulatory thresholds such as WHO/FSSAI/UK FSA).
   - *Missing or Unavailable Data* (explicitly reported rather than silently imputed).
2. **Explainable by Design (XAI):** Predictions are never presented as uninterpretable black boxes. Every classification is coupled with local and global SHAP (SHapley Additive exPlanations) values to illustrate feature contribution.
3. **Evidence-Based Additive Analysis:** Additives are evaluated based on declared functional categories and international regulatory reference standards, avoiding unscientific alarmism or fear-mongering.

---

## 2. Academic & Research Objectives

NutriScan AI satisfies rigorous requirements for a final-year AIML Capstone Project, viva examination, and an IEEE-style research publication:

- **Empirical Machine Learning Benchmarking:** Systematically compares 9 distinct learning paradigms across classification metrics (Accuracy, Precision, Recall, F1-Score, ROC-AUC) using 5-fold Stratified Cross-Validation and GridSearchCV hyperparameter tuning:
  - Linear Models (Logistic Regression)
  - Non-parametric Instance-based (K-Nearest Neighbors)
  - Tree-based & Ensembles (Decision Trees, Random Forests, AdaBoost)
  - Support Vector Machines (SVM with RBF and Linear Kernels)
  - Probabilistic Models (Gaussian Naive Bayes)
  - Heterogeneous Ensembles (Voting Classifier, Stacking Classifier with Meta-Learner)
- **Mathematical Interpretability:** Implements cooperative game theory via Shapley values to compute the marginal contribution of each nutritional feature towards risk grade predictions.
- **Unsupervised Nutritional Clustering:** Leverages K-Means clustering with Elbow and Silhouette diagnostics to discover latent nutritional profile groupings without manual class labels.
- **Heuristic Graph Search for Healthier Alternatives:** Evaluates informed and uninformed search strategies (BFS, DFS, Uniform Cost Search, Greedy Best-First Search, and A* Search) to identify nutritionally superior product substitutes within an empirical metric feature space.
- **Multimodal Ingestion:** Combines live client-side video stream barcode parsing (ZXing) with server-side document computer vision (Tesseract OCR / Google Vision API) for resilient food product identification.

---

## 3. System Architecture Overview

NutriScan AI employs a modular 3-tier distributed microservices-ready architecture:

```
+---------------------------------------------------------------------------------------+
|                                    TIER 1: CLIENT SPA                                 |
|  React 18 | TypeScript 5 | Vite 5 | Tailwind CSS 3 | Lucide React | Plotly.js | ZXing |
+-------------------------------------------+-------------------------------------------+
                                            |
                                            | HTTPS / WSS / JSON REST
                                            | JWT Bearer Token + HttpOnly Cookie
                                            v
+---------------------------------------------------------------------------------------+
|                                TIER 2: APPLICATION SERVICE                            |
|             FastAPI (Python 3.11) | Uvicorn ASGI | Celery Distributed Workers         |
|  +--------------------+  +---------------------+  +--------------------------------+  |
|  | API Gate & Routers |  | Business Services   |  | ML & Heuristic Engine          |  |
|  | - Auth & Users     |  | - Product Service   |  | - Scikit-Learn Classifiers     |  |
|  | - Scanner & OCR    |  | - Nutrition Service |  | - SHAP Tree/Kernel Explainers  |  |
|  | - Analytics/Admin  |  | - Additive Parser   |  | - K-Means Clusterer            |  |
|  | - AI Chat Assistant|  | - Recommender Engine|  | - Deterministic Expert System  |  |
|  +--------------------+  +---------------------+  +--------------------------------+  |
+-------------------------------------------+-------------------------------------------+
                                            |
                      +---------------------+---------------------+
                      |                                           |
                      v                                           v
+---------------------------------------+   +-------------------------------------------+
|      TIER 3A: PERSISTENCE LAYER       |   |       TIER 3B: CACHE & BROKER LAYER       |
|            PostgreSQL 15              |   |                  Redis 7                  |
| - Users, Scans, Predictions           |   | - Session Tokens & Revocation Blocklist   |
| - Products & Nutrition Facts          |   | - Open Food Facts External API Cache      |
| - Ingredients & Additive Catalog      |   | - Rate Limiter (Token Bucket Counters)    |
| - ML Experiment Registry              |   | - Celery Message Broker & Task Results    |
+---------------------------------------+   +-------------------------------------------+
```

---

## 4. Technology Stack Matrix

| Layer | Technology | Version | Architectural Responsibility |
|---|---|---|---|
| **Frontend Framework** | React.js | 18.2.0 | Declarative component UI, Virtual DOM reconciliation |
| **Build Tooling** | Vite | 5.x | Instant HMR, optimized ESM bundling, asset hashing |
| **Language** | TypeScript | 5.x | Strict compile-time static typing across all interfaces |
| **Styling** | Tailwind CSS | 3.4.x | Utility-first responsive design tokens, zero runtime CSS overhead |
| **Routing** | React Router DOM | 6.22.x | Declarative client-side routing, protected route guards |
| **Data Visualization** | Plotly.js / React-Plotly | 2.29.x | Scientific interactive charts (SHAP waterfall, ROC, confusion matrix) |
| **Client Vision** | @zxing/browser | 0.1.5 | Real-time multi-format video barcode and QR decoding |
| **Form Handling** | React Hook Form + Zod | 7.x / 3.x | Uncontrolled performant form binding, schema validation |
| **HTTP Client** | Axios | 1.6.x | Centralized API client, JWT interception, silent token refresh |
| **Backend Framework** | FastAPI | 0.109.x | High-performance asynchronous Python REST API via Starlette/Pydantic |
| **ASGI Server** | Uvicorn | 0.27.x | High-throughput asynchronous server gateway interface |
| **Primary Database** | PostgreSQL | 15.x | ACID-compliant relational persistence, JSONB support, full-text search |
| **Cache & Task Broker** | Redis | 7.x | High-throughput in-memory caching, rate-limiting, session store |
| **ORM & Migrations** | SQLAlchemy / Alembic | 2.0.x / 1.13.x | Python object-relational mapping, versioned DDL migrations |
| **Machine Learning** | scikit-learn | 1.4.x | Classification, regression, clustering, model evaluation |
| **Explainable AI** | SHAP | 0.44.x | Game-theoretic feature attribution and waterfall visualizations |
| **OCR Engines** | Tesseract OCR / Google Vision | 5.3 / v1 | Image preprocessing, binarization, optical text extraction |
| **Task Queue** | Celery | 5.3.x | Asynchronous background processing for heavy OCR and ML tasks |
| **Containerization** | Docker & Docker Compose | 25.x / 2.x | Multi-stage image packaging, reproducible deployment topology |
| **Reverse Proxy** | Nginx | 1.25.x | SSL termination, static asset serving, gzip/brotli compression |

---

## 5. Component Architecture

### 5.1 Frontend Component Architecture

The frontend is architecturally partitioned into four decoupled layers:
1. **Design System & Primitives (`components/ui/`):** Pure presentation components (`Button`, `Card`, `Badge`, `Modal`, `Toast`, `Table`, `Skeleton`, `ProgressBar`, `Tabs`, `Alert`, `Tooltip`). Completely agnostic of business domain logic.
2. **Layout Wrappers (`components/layout/`):** High-level framing for distinct application modes:
   - `PublicLayout`: Unauthenticated header, marketing navigation, footer.
   - `AppLayout`: Collapsible authenticated sidebar, dynamic header, breadcrumb trail, notification tray.
   - `AuthLayout`: Centered, distraction-free authentication card container.
3. **Domain Feature Widgets (`components/features/`):** Domain-coupled interactive visualizations:
   - `Scanner/`: Camera selector, video viewfinder, ZXing stream processor, upload dropzone.
   - `Nutrition/`: Macro/micronutrient progress bars, caloric distribution donut charts, serving toggle.
   - `Ingredients/`: Additive classification pills, regulatory warning accordions, allergen badges.
   - `Explainability/`: Interactive SHAP feature attribution bar plots, decision waterfall graphs.
   - `MLMetrics/`: Confusion matrix heatmaps, ROC-AUC curves, cross-validation variance charts.
   - `Comparison/`: Multi-column attribute grids, radar/spider nutritional comparison charts.
   - `Assistant/`: Conversational thread pane, streaming message bubbles, product context cards.
4. **Services & State Layer (`services/`, `context/`, `hooks/`):** Encapsulates network operations, caching, and reactivity. `AuthContext` holds the transient access token in volatile memory; `AppContext` manages active product focus and UI notifications.

### 5.2 Backend Service Architecture

The backend implements a clean Domain-Driven Service Layer architecture:
- **Routers (`api/v1/routers/`):** Pure protocol translation; validates incoming HTTP payloads via Pydantic schemas, handles route authorization dependencies, and dispatches to services.
- **Service Layer (`services/`):** Pure business logic isolated from HTTP transport:
  - `AuthService`: Password hashing, token generation, cryptographic verification tokens.
  - `ProductService`: Local DB lookup, Open Food Facts cache-through retrieval, product persistence.
  - `OCRService`: Image denoise/binarization, text extraction, nutritional regex parsing.
  - `ClassificationService`: Model deserialization (joblib), feature vector synthesis, probability inference.
  - `ExplainerService`: Background calculation of SHAP TreeExplainer/KernelExplainer values.
  - `RecommendationService`: Heuristic graph traversal and k-NN nutritional proximity retrieval.
  - `ChatAssistantService`: Product context synthesis, prompt construction, LLM response orchestration.
- **Core Engine (`ml/`, `core/`):** Model serialization handlers, expert rule evaluation matrices, and database transaction managers.

---

## 6. End-to-End Data Flow Architecture

The end-to-end data processing lifecycle is structured as an explicit 10-stage intelligent pipeline:

```
[User Action: Camera Barcode Scan / QR Scan / Image Upload]
                           |
                           v
          [Stage 1: Ingestion & Format Decoding]
       (ZXing client decode OR Multipart image upload)
                           |
                           v
          [Stage 2: Product Identification]
         (Query PostgreSQL local products cache)
         /                                    \
  (Product Found)                      (Product Not Found)
        |                                       |
        |                             [Stage 3: External Retrieval]
        |                             (Open Food Facts API v2 Fetch)
        |                              /                           \
        |                       (OFF Match)                  (No OFF Match)
        |                            |                             |
        |                      (Cache in DB)              [Stage 4: OCR Extraction]
        |                            |                    (Tesseract / Google Vision)
        |                            |                             |
        +----------------------------+-----------------------------+
                                     |
                                     v
                 [Stage 5: Data Normalization & Validation]
               (Normalize units: kcal, g, mg to 100g basis)
               (Compute data_completeness_score: 0.0 - 1.0)
                                     |
                                     v
                 [Stage 6: Ingredient & Additive Parsing]
               (Regex match INS/E-numbers against reference DB)
               (Identify declared allergens from statutory list)
                                     |
                                     v
                 [Stage 7: Deterministic Expert System Rules]
               (Evaluate WHO / FSA thresholds: High Sugar/Sodium)
                                     |
                                     v
                 [Stage 8: Machine Learning Classification]
               (Vectorize features -> Pipeline Scaler -> Best Model)
               (Predict NutriScore grade A-E + Class Probabilities)
                                     |
                                     v
                 [Stage 9: Explainable AI Attribution]
               (Generate SHAP values: positive/negative feature impacts)
                                     |
                                     v
                 [Stage 10: Alternative Recommendation Search]
               (A* / Heuristic Search within category for higher NutriScore)
                                     |
                                     v
           [Unified JSON Response to Client Visualization Views]
```

---

## 7. Explainable AI (XAI) & ML Integration

### 7.1 Algorithmic Framework

NutriScan AI approaches food intelligence through three complementary ML paradigms:
1. **Multiclass Risk Classification:** Predicts the standardized NutriScore grade ($A, B, C, D, E$). Clearly differentiated in methodology from the official deterministic Santé Publique France points calculation ($N - P$ points based on 2023 revised specifications for general foods, beverages, cheeses, fats, and red meats). The ML model is an inductive statistical estimator predicting class probability distributions from continuous macronutrient declarations, providing robust predictions even when ingredient-level percentages (% fruits/vegetables) are missing from consumer packaging.
2. **Nutritional Label-Consistency Anomaly Screening (Regression):** Caloric energy density ($kcal/100g$) is biochemically determined by macronutrient mass via the Atwater general factor system ($4\text{ kcal/g}$ carbs/protein, $9\text{ kcal/g}$ fat, $2\text{ kcal/g}$ fiber). The regression experiment functions as an **estimation and label-consistency anomaly screening tool**: comparing manufacturer-declared calories against predicted values to screen for label anomalies. Anomaly thresholds are calibrated strictly on validation residuals without test-set leakage. When an anomaly is flagged, the system presents four potential explanations (OCR extraction artifacts, statutory regulatory rounding variations under EU FIC/FDA, database transmission typos, or genuine formulation discrepancies). Crucially, a statistical regression anomaly is explicitly treated as a screening flag and is **never claimed as proof of legal non-compliance**. All energy-derived columns are excluded from feature matrix $\mathbf{X}_{\text{reg}}$ to prevent target leakage.
3. **Nutritional Segmentation Clustering:** Unsupervised K-Means clustering identifies distinct clusters (e.g., "Protein Dense, Low Sugar", "Ultra-Processed High Sugar", "Sodium Heavy Savory") across continuous nutritional dimensions.

### 7.2 Explainability Pipeline (SHAP)

To satisfy IEEE research standards, NutriScan AI rejects opaque classifications. For the selected ensemble model (Random Forest / Stacking Classifier):
- A serialized `TreeExplainer` or `KernelExplainer` computes the exact Shapley values $\phi_i$ for each input nutritional feature across the 5 output classes. The UI explains the predicted class by default, with an interactive class selector:
$$\phi_i(x) = \sum_{S \subseteq F \setminus \{i\}} \frac{|S|!(|F| - |S| - 1)!}{|F|!} \left[ f_x(S \cup \{i\}) - f_x(S) \right]$$
- **Frontend Presentation:**
  - *Feature Importance Summary:* Shows the global relative weight of sugar, saturated fat, sodium, fiber, and protein.
  - *Local Waterfall Plot:* Illustrates how the product's baseline log-odds $E[f(x)]$ was pushed higher by risk nutrients (+14.2 g sugar) or pulled lower by protective nutrients (-4.1 g fiber).
  - *Plain Language Synthesis:* Automatically translates mathematical SHAP vectors into human-readable narratives.

---

## 8. Expert Rules Engine Architecture

To guarantee consumer safety and regulatory precision, NutriScan AI implements a transparent, deterministic Expert Rules Engine that runs concurrently with ML predictions.

### Rule Evaluation Specification

| Rule ID | Identifier | Threshold / Condition | Severity | Regulatory Origin | Action / Output |
|---|---|---|---|---|---|
| **RULE-01** | `HIGH_SUGAR` | `sugar_100g > 22.5g` (solids) or `> 11.25g` (liquids) | Warning | UK FSA / WHO Europe (2023) | Flag high free sugar content; recommend moderation |
| **RULE-02** | `HIGH_SODIUM` | `sodium_100g > 600mg` (`salt > 1.5g per 100g`) | Warning | UK FSA / WHO Global Benchmark | Highlight cardiovascular hypertension risk factor |
| **RULE-03** | `HIGH_SAT_FAT` | `saturated_fat_100g > 5.0g` (solids) or `> 2.5g` (liquids) | Warning | UK FSA Traffic Light Guidance | Flag high saturated fatty acid concentration |
| **RULE-04** | `TRANS_FAT_ALERT`| Trans fat $> 2\%$ by mass of total oils/fats | Alert | FSSAI Regulations (2021) / WHO | Alert user to exceeding FSSAI 2% limit for edible oils/fats |
| **RULE-05** | `ALLERGEN_DECLARED` | Match against 14 statutory allergens | Critical Info | EU FIC Reg 1169/2011 / US FALCPA | High-contrast allergen alert badge |
| **RULE-06** | `SWEETENER_DETECTED` | Presence of approved intense non-nutritive sweeteners | Information | FSSAI / EFSA Reg 1333/2008 | Neutral dietary awareness notice for consumer management |
| **RULE-07** | `INCOMPLETE_LABEL` | `data_completeness_score < 0.60` | Notice | Project Data-Quality Heuristic | Display notice that analysis is based on partial label fields |

Every fired rule returns an object with the observed value, the trigger condition, the reference standard, and a plain-language explanation.

---

## 9. Product Recommendation: Production Engine vs. Academic Search Experiment

### 9.1 Production Recommendation Engine: Multi-Criteria Filtering & Ranking
In the production web application, recommendations are driven by **Nutritional Multi-Criteria Filtering and Pareto-Optimized Distance Ranking**:
- Hard filters restrict candidates to the same category taxonomy with strictly lower sugar and sodium, higher protein, and superior NutriScore grade.
- Candidates are ranked by weighted nutritional improvement distance, executing in sub-millisecond database queries.

### 9.2 Academic Graph Search Experiment (A*, UCS, Greedy Best-First)
To demonstrate core AIML search paradigms for academic viva evaluation:
- **Graph Formulation:** Packaged foods serve as nodes; edges link products sharing taxonomic category branches with edge costs representing category/brand transition friction $g(n)$.
- **Heuristic Admissibility Reassessment:** In a discrete product catalog with non-Euclidean category transition costs, proving strict heuristic admissibility ($h(n) \le h^*(n)$) across all transitions cannot be guaranteed without arbitrary scaling. Therefore, A* search is retained as an **exploratory academic experiment** in `SearchAlgorithmInspector.tsx` to compare candidate expansions against UCS ($h=0$) and Greedy Best-First ($f=h$).

---

## 10. Authentication & Security Architecture

NutriScan AI implements a hardened dual-token authentication model adhering to modern OWASP browser storage standards:

- **Access Token:** Short-lived (15 minutes) signed JSON Web Token (JWT) using HMAC-SHA256 (`HS256`). Kept exclusively in transient React runtime memory. Never written to `localStorage` or `sessionStorage` to mitigate Cross-Site Scripting (XSS) extraction risks.
- **Refresh Token:** Long-lived (7 days) cryptographically random UUID/hash stored in a secure `HttpOnly`, `SameSite=Lax`, `Secure` cookie with path `Path=/api/v1/auth`. Inaccessible to client JavaScript and scoped to authentication lifecycle endpoints (`/refresh`, `/logout`).
- **Silent Refresh Interception:** Axios HTTP interceptors catch `401 Unauthorized` responses and dispatch a single background handshake to `/api/v1/auth/refresh`. Upon receipt of a refreshed access token, pending API requests are seamlessly replayed without disrupting the user.
- **Role-Based Access Control (RBAC):** Every endpoint validates JWT user roles (`user` vs `admin`). Model deployment and rollback endpoints enforce strict admin RBAC, automated artifact validation, latency benchmarks, and audit logging.

---

## 11. External Integration & Fallback Strategy

```
+-------------------+           +-----------------------+           +----------------------+
| Client Scan Event | --------> | Local PostgreSQL DB   | --Match-> | Instant Return (<50ms)|
+-------------------+           +-----------------------+           +----------------------+
                                            |
                                         No Match
                                            v
                                +-----------------------+
                                | Open Food Facts API   | --Match-> [Save to DB & Return]
                                +-----------------------+
                                            |
                                         Timeout / 404
                                            v
                                +-----------------------+
                                | Tesseract OCR Pipeline| --Extracted-> [Save to DB & Return]
                                +-----------------------+
                                            |
                                         Failed
                                            v
                                +-----------------------+
                                | User Manual Form Entry| ----------> [Save as Manual Source]
                                +-----------------------+
```

1. **Redis Caching Tier:** Open Food Facts HTTP responses are cached in Redis with a 24-hour TTL (`product:off:{barcode}`) to drastically minimize external network latency and respect public API rate limits.
2. **Resilient Offline / Mock Fallbacks:** In development or during network outages, mock adapters provide realistic, schema-valid data structures for immediate UI rendering without breaking application state.

---

## 12. Deployment & Infrastructure Architecture

The entire solution is packaged as a multi-container Docker Compose cluster:

```
                                  [Internet]
                                      |
                                      v
                              +---------------+
                              | Nginx Proxy   |  (Port 80 / 443)
                              +---------------+
                               /             \
                              /               \
                             v                 v
            +--------------------+         +--------------------+
            | frontend container |         | backend container  |  (Port 8000)
            | (Vite Static Build)|         | (FastAPI / Uvicorn)|
            +--------------------+         +--------------------+
                                               /     |     \
                                              /      |      \
                                             v       v       v
                             +----------------+ +-------+ +---------------+
                             | Celery Workers | | Redis | | PostgreSQL 15 |
                             | (OCR/ML Tasks) | | (7.x) | |               |
                             +----------------+ +-------+ +---------------+
```

- **Environment Isolation:** Configuration parameters are injected at container runtime via `.env` specifications.
- **Static Assets:** The production React bundle is compiled into minified static assets and served directly through Nginx with Brotli/Gzip compression and immutable cache-control headers.

---

## 13. Scalability, Reliability & Fault Tolerance

1. **Stateless Backend Nodes:** FastAPI instances maintain zero in-memory session state, enabling seamless horizontal scale-out behind load balancers.
2. **Asynchronous Non-blocking IO:** Database queries are driven through asynchronous SQLAlchemy sessions, ensuring worker threads are never blocked during IO operations.
3. **Queue-Decoupled Heavy Computation:** CPU-intensive OCR text parsing and complex ensemble SHAP recalculations are offloaded to Celery background task workers via Redis message brokers.
4. **Client-Side Graceful Degradation:** When device cameras are inaccessible or permissions are denied, the frontend seamlessly degrades to manual barcode entry or image file drop zones.

---

## 14. Known Constraints & Technical Limitations

1. **Open Food Facts Data Completeness:** Open Food Facts is a crowdsourced repository. Certain products lack micronutrient or additive breakdowns. NutriScan AI mitigates this by computing a `data_completeness_score` and clearly labeling absent metrics as *"Not Available"*.
2. **OCR Variance:** Label recognition accuracy is inherently dependent on photographic resolution, lighting, surface curvature, and multilingual text. The application displays an extraction confidence metric and provides an editing step before running ML predictions.
3. **Camera Security Contexts:** The W3C `MediaDevices.getUserMedia` API is strictly restricted to secure contexts (`https://` or `localhost`). Unencrypted HTTP deployments will disable camera scanning features.
4. **ML Generalization Boundaries:** The classifiers are trained primarily on standard packaged food categories. Specialized infant formulas, medicinal supplements, or raw agricultural produce fall outside the model's domain and are accompanied by explicit informational disclaimers.
