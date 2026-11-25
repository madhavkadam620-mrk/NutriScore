# NutriScan AI – Database Schema

> **Version:** 1.0.0  
> **Last Updated:** 2026-11-21  
> **Authors:** NutriScan AI Engineering Team

---

## Table of Contents

1. [Overview](#overview)
2. [Technology Stack](#technology-stack)
3. [Schema Initialization](#schema-initialization)
4. [CREATE TABLE Statements](#create-table-statements)
   - [users](#1-users)
   - [products](#2-products)
   - [nutrition_facts](#3-nutrition_facts)
   - [ingredients](#4-ingredients)
   - [user_scans](#5-user_scans)
   - [saved_products](#6-saved_products)
   - [ml_predictions](#7-ml_predictions)
   - [product_comparisons](#8-product_comparisons)
   - [ml_experiments](#9-ml_experiments)
   - [chat_messages](#10-chat_messages)
   - [refresh_tokens](#11-refresh_tokens)
   - [email_verifications](#12-email_verifications)
   - [password_resets](#13-password_resets)
5. [Indexes](#indexes)
6. [Views](#views)
7. [Triggers & Functions](#triggers--functions)
8. [Redis Schema](#redis-schema)
9. [Entity Relationship Diagram](#entity-relationship-diagram)
10. [Foreign Key Relationships](#foreign-key-relationships)
11. [SQLAlchemy Models](#sqlalchemy-models)
12. [Migration Strategy](#migration-strategy)
13. [Performance Notes](#performance-notes)

---

## Overview

NutriScan AI uses a relational database (PostgreSQL 15) as its primary data store for all persistent entities: users, food products, nutritional data, ML experiment tracking, and chat history. Redis 7 is used as a secondary store for ephemeral data: session tokens, response caches, and rate-limiting counters.

The schema is designed around the following principles:

- **UUID primary keys** throughout — avoids enumerable integer IDs in public APIs and allows client-side key generation.
- **`TIMESTAMPTZ` (timestamp with time zone)** for all datetime columns — stores UTC, displays in user's local zone.
- **`DECIMAL` over `FLOAT`** for all nutritional values — avoids floating-point precision errors in nutritional calculations.
- **`JSONB`** for semi-structured ML artefacts (SHAP values, hyperparameters, CV results) — queryable with PostgreSQL's JSON operators.
- **Row-level soft deletes** are implemented via `is_active` / `revoked_at` columns rather than hard `DELETE` to preserve audit trails.

---

## Technology Stack

| Component      | Technology        | Version | Purpose                                    |
|----------------|-------------------|---------|--------------------------------------------|
| Primary DB     | PostgreSQL        | 15.x    | Relational persistence                     |
| Cache / Session| Redis             | 7.x     | Sessions, response cache, rate-limiting    |
| ORM            | SQLAlchemy        | 2.x     | Python ORM layer                           |
| Migrations     | Alembic           | 1.13.x  | Schema versioning and migrations           |
| Connection Pool| PgBouncer         | 1.22.x  | Connection pooling (transaction mode)      |

---

## Schema Initialization

```sql
-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";      -- gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "pg_trgm";       -- trigram full-text search on names
CREATE EXTENSION IF NOT EXISTS "btree_gin";     -- GIN indexes on scalar types
CREATE EXTENSION IF NOT EXISTS "unaccent";      -- accent-insensitive search

-- Set default timezone for all sessions
SET timezone = 'UTC';

-- Create a dedicated schema (optional namespace isolation)
-- CREATE SCHEMA nutriscan;
-- SET search_path = nutriscan, public;
```

---

## CREATE TABLE Statements

---

### 1. `users`

Stores registered user accounts. Passwords are stored as bcrypt hashes only — the plaintext is never persisted.

```sql
CREATE TABLE users (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR(255)    NOT NULL,
    password_hash   VARCHAR(255)    NOT NULL,
    full_name       VARCHAR(255)    NOT NULL,
    role            VARCHAR(20)     NOT NULL DEFAULT 'user'
                        CHECK (role IN ('user', 'admin')),
    is_verified     BOOLEAN         NOT NULL DEFAULT FALSE,
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    last_login      TIMESTAMPTZ,

    CONSTRAINT users_email_unique UNIQUE (email),
    CONSTRAINT users_email_format CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
    CONSTRAINT users_full_name_nonempty CHECK (LENGTH(TRIM(full_name)) > 0)
);

COMMENT ON TABLE  users                 IS 'Registered NutriScan AI user accounts.';
COMMENT ON COLUMN users.id              IS 'UUID primary key, generated server-side.';
COMMENT ON COLUMN users.email           IS 'Unique login email address (lowercased on insert via trigger).';
COMMENT ON COLUMN users.password_hash   IS 'bcrypt hash (cost factor 12). Plaintext is never stored.';
COMMENT ON COLUMN users.role            IS 'Authorization role: user | admin.';
COMMENT ON COLUMN users.is_verified     IS 'TRUE once email verification link is clicked.';
COMMENT ON COLUMN users.is_active       IS 'FALSE for soft-deleted or banned accounts.';
COMMENT ON COLUMN users.last_login      IS 'UTC timestamp of the most recent successful login.';
```

---

### 2. `products`

Central product catalogue. Each row represents a unique packaged food product. Products may originate from Open Food Facts, manual entry, OCR scan, or the Nutritionix API.

```sql
CREATE TABLE products (
    id                      UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    barcode                 VARCHAR(50),
    name                    VARCHAR(500)    NOT NULL,
    brand                   VARCHAR(255),
    category                VARCHAR(100),
    sub_category            VARCHAR(100),
    image_url               TEXT,
    serving_size            DECIMAL(10, 2),
    serving_unit            VARCHAR(20),
    data_source             VARCHAR(30)
                                CHECK (data_source IN (
                                    'open_food_facts',
                                    'manual',
                                    'ocr',
                                    'nutritionix'
                                )),
    is_verified             BOOLEAN         NOT NULL DEFAULT FALSE,
    off_id                  VARCHAR(255),
    off_url                 TEXT,
    data_completeness_score DECIMAL(5, 2)
                                CHECK (data_completeness_score BETWEEN 0 AND 100),
    created_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

    CONSTRAINT products_barcode_unique  UNIQUE (barcode),
    CONSTRAINT products_name_nonempty   CHECK (LENGTH(TRIM(name)) > 0),
    CONSTRAINT products_serving_size_positive CHECK (serving_size IS NULL OR serving_size > 0),
    CONSTRAINT products_off_url_format  CHECK (off_url IS NULL OR off_url LIKE 'https://%')
);

COMMENT ON TABLE  products                          IS 'Master catalogue of food products scanned or entered into NutriScan.';
COMMENT ON COLUMN products.barcode                  IS 'EAN-13, UPC-A, or QR code value. NULL for OCR-only entries.';
COMMENT ON COLUMN products.off_id                   IS 'Open Food Facts product identifier (barcode value used as OFF id).';
COMMENT ON COLUMN products.off_url                  IS 'Canonical URL on world.openfoodfacts.org for this product.';
COMMENT ON COLUMN products.data_completeness_score  IS 'Percentage 0–100 of mandatory nutritional fields populated.';
COMMENT ON COLUMN products.is_verified              IS 'TRUE when a human admin has manually verified the product data.';
```

---

### 3. `nutrition_facts`

Nutritional breakdown per product. A single product may have multiple rows (e.g., per 100 g vs. per serving), though one is canonical.

```sql
CREATE TABLE nutrition_facts (
    id                      UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id              UUID            NOT NULL
                                REFERENCES products(id) ON DELETE CASCADE,
    per_100g                BOOLEAN         NOT NULL DEFAULT TRUE,
    per_serving             BOOLEAN         NOT NULL DEFAULT FALSE,

    -- Energy
    calories                DECIMAL(10, 2),     -- kcal

    -- Macronutrients (grams)
    protein                 DECIMAL(10, 2),
    carbohydrates           DECIMAL(10, 2),
    sugar                   DECIMAL(10, 2),
    added_sugar             DECIMAL(10, 2),
    dietary_fiber           DECIMAL(10, 2),
    total_fat               DECIMAL(10, 2),
    saturated_fat           DECIMAL(10, 2),
    trans_fat               DECIMAL(10, 2),

    -- Micronutrients (mg unless noted)
    cholesterol             DECIMAL(10, 2),     -- mg
    sodium                  DECIMAL(10, 2),     -- mg
    potassium               DECIMAL(10, 2),     -- mg

    -- Vitamins & Minerals (% Daily Value stored as decimal, e.g. 0.25 = 25%)
    vitamin_a               DECIMAL(10, 2),     -- µg RAE
    vitamin_c               DECIMAL(10, 2),     -- mg
    calcium                 DECIMAL(10, 2),     -- mg
    iron                    DECIMAL(10, 2),     -- mg

    -- ML metadata
    is_ml_predicted         BOOLEAN         NOT NULL DEFAULT FALSE,
    prediction_confidence   DECIMAL(5, 4)
                                CHECK (prediction_confidence IS NULL
                                    OR prediction_confidence BETWEEN 0 AND 1),
    data_source             VARCHAR(30)
                                CHECK (data_source IN (
                                    'open_food_facts',
                                    'manual',
                                    'ocr',
                                    'nutritionix',
                                    'ml_predicted'
                                )),
    created_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

    CONSTRAINT nf_calories_positive   CHECK (calories IS NULL OR calories >= 0),
    CONSTRAINT nf_protein_positive    CHECK (protein  IS NULL OR protein  >= 0),
    CONSTRAINT nf_fat_positive        CHECK (total_fat IS NULL OR total_fat >= 0),
    CONSTRAINT nf_sodium_positive     CHECK (sodium IS NULL OR sodium >= 0),
    CONSTRAINT nf_per_basis_mutex     CHECK (per_100g != per_serving OR (per_100g = TRUE AND per_serving = FALSE))
);

COMMENT ON TABLE  nutrition_facts                   IS 'Per-product nutritional breakdown. One row per basis (per 100g or per serving).';
COMMENT ON COLUMN nutrition_facts.is_ml_predicted   IS 'TRUE when nutritional values were filled in by the ML imputation model.';
COMMENT ON COLUMN nutrition_facts.prediction_confidence IS '0–1 confidence score from the ML model (NULL when is_ml_predicted = FALSE).';
```

---

### 4. `ingredients`

Parsed ingredient list for each product. Each additive, allergen, or base ingredient is a separate row, ordered by `sort_order` to preserve the declared sequence.

```sql
CREATE TABLE ingredients (
    id                  UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id          UUID            NOT NULL
                            REFERENCES products(id) ON DELETE CASCADE,

    -- Raw OCR / label text for the full ingredient string (only on first row per product)
    raw_text            TEXT,

    -- Parsed fields
    name                VARCHAR(255),
    ins_number          VARCHAR(20),        -- Codex Alimentarius INS number, e.g. "INS 471"
    e_number            VARCHAR(20),        -- EU E-number, e.g. "E471"
    declared_function   VARCHAR(100),       -- As stated on label, e.g. "emulsifier"
    category            VARCHAR(50)
                            CHECK (category IN (
                                'artificial_colour',
                                'preservative',
                                'sweetener',
                                'emulsifier',
                                'flavour_enhancer',
                                'antioxidant',
                                'stabiliser',
                                'thickener',
                                'other'
                            )),
    is_allergen         BOOLEAN         NOT NULL DEFAULT FALSE,
    allergen_type       VARCHAR(50),        -- e.g. 'gluten','peanuts','tree_nuts','soy','dairy'
    regulatory_status   VARCHAR(50),        -- e.g. 'approved','banned_eu','restricted'
    evidence_summary    TEXT,               -- One-sentence safety summary surfaced in UI
    information_source  VARCHAR(100),       -- e.g. 'FSSAI 2011', 'EFSA 2019', 'PubMed:12345678'
    sort_order          INTEGER         NOT NULL DEFAULT 0,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

    CONSTRAINT ingredients_sort_order_positive CHECK (sort_order >= 0)
);

COMMENT ON TABLE  ingredients               IS 'Parsed ingredient list items for each product.';
COMMENT ON COLUMN ingredients.ins_number    IS 'International Numbering System code per Codex Alimentarius (e.g. INS 102).';
COMMENT ON COLUMN ingredients.e_number      IS 'European Union additive code (e.g. E102 Tartrazine).';
COMMENT ON COLUMN ingredients.sort_order    IS 'Position in the declared ingredient list (0 = first / most abundant).';
COMMENT ON COLUMN ingredients.evidence_summary IS 'Plain-language safety summary shown to users in the app.';
```

---

### 5. `user_scans`

Audit log of every product scan initiated by a user. Stores the raw barcode / OCR data for debugging and reprocessing.

```sql
CREATE TABLE user_scans (
    id                  UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID            NOT NULL
                            REFERENCES users(id) ON DELETE CASCADE,
    product_id          UUID
                            REFERENCES products(id) ON DELETE SET NULL,

    scan_method         VARCHAR(20)     NOT NULL
                            CHECK (scan_method IN (
                                'qr',
                                'barcode',
                                'ocr_upload',
                                'manual_entry'
                            )),
    raw_scan_data       TEXT,           -- Raw barcode string or image file path
    ocr_text            TEXT,           -- Extracted OCR text (NULL for barcode scans)
    analysis_requested  BOOLEAN         NOT NULL DEFAULT TRUE,
    scanned_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  user_scans                    IS 'Every scan event performed by a user, including failed lookups.';
COMMENT ON COLUMN user_scans.product_id         IS 'NULL when the scan did not resolve to a known product.';
COMMENT ON COLUMN user_scans.raw_scan_data      IS 'Raw barcode value or uploaded image storage key.';
COMMENT ON COLUMN user_scans.ocr_text           IS 'Full text extracted by Tesseract / Google Vision from an uploaded label image.';
COMMENT ON COLUMN user_scans.analysis_requested IS 'FALSE when user dismissed analysis before it completed.';
```

---

### 6. `saved_products`

User's personal product library — products they have bookmarked for later reference.

```sql
CREATE TABLE saved_products (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID        NOT NULL
                    REFERENCES users(id) ON DELETE CASCADE,
    product_id  UUID        NOT NULL
                    REFERENCES products(id) ON DELETE CASCADE,
    saved_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    notes       TEXT,

    CONSTRAINT saved_products_user_product_unique UNIQUE (user_id, product_id),
    CONSTRAINT saved_products_notes_max_length    CHECK (notes IS NULL OR LENGTH(notes) <= 2000)
);

COMMENT ON TABLE  saved_products        IS 'User bookmarks / personal product library.';
COMMENT ON COLUMN saved_products.notes  IS 'User-authored notes about this product (max 2000 chars).';
```

---

### 7. `ml_predictions`

Stores the output of every ML model inference run against a product. Includes SHAP explainability values and raw probabilities for the full class distribution.

```sql
CREATE TABLE ml_predictions (
    id                      UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id              UUID        NOT NULL
                                REFERENCES products(id) ON DELETE CASCADE,

    -- Model identity
    model_name              VARCHAR(100) NOT NULL,          -- e.g. 'nutriscore_classifier'
    model_version           VARCHAR(20)  NOT NULL,          -- e.g. 'v2.3.1'

    -- Prediction output
    predicted_class         VARCHAR(100),                   -- e.g. 'A', 'B', 'C', 'D', 'E'
    predicted_class_label   VARCHAR(100),                   -- e.g. 'Excellent', 'Poor'
    confidence              DECIMAL(5, 4)
                                CHECK (confidence BETWEEN 0 AND 1),

    -- Full probability distribution per class (JSON object: {class: probability})
    probabilities           JSONB,

    -- SHAP explanation values (JSON object: {feature_name: shap_value})
    shap_values             JSONB,

    -- Global feature importances (JSON object: {feature_name: importance_score})
    feature_importances     JSONB,

    -- The actual feature vector used for this inference
    features_used           JSONB,

    predicted_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT mlp_confidence_range CHECK (confidence IS NULL OR confidence BETWEEN 0 AND 1)
);

COMMENT ON TABLE  ml_predictions                    IS 'Per-product ML model predictions with full explainability artefacts.';
COMMENT ON COLUMN ml_predictions.probabilities      IS 'JSONB: {"A": 0.72, "B": 0.18, "C": 0.06, "D": 0.03, "E": 0.01}';
COMMENT ON COLUMN ml_predictions.shap_values        IS 'JSONB: {"sodium": -0.34, "sugar": -0.21, "fiber": +0.18, ...}';
COMMENT ON COLUMN ml_predictions.features_used      IS 'Exact feature vector submitted to the model for reproducibility.';
```

---

### 8. `product_comparisons`

Persists user-initiated side-by-side product comparisons. `product_ids` is a PostgreSQL UUID array column storing 2–5 product IDs.

```sql
CREATE TABLE product_comparisons (
    id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID        NOT NULL
                            REFERENCES users(id) ON DELETE CASCADE,
    product_ids         UUID[]      NOT NULL,
    comparison_name     VARCHAR(255),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT pc_min_products  CHECK (array_length(product_ids, 1) >= 2),
    CONSTRAINT pc_max_products  CHECK (array_length(product_ids, 1) <= 5),
    CONSTRAINT pc_name_max      CHECK (comparison_name IS NULL OR LENGTH(comparison_name) <= 255)
);

COMMENT ON TABLE  product_comparisons               IS 'Saved side-by-side product comparison sessions.';
COMMENT ON COLUMN product_comparisons.product_ids   IS 'Array of 2–5 product UUIDs selected for comparison.';
COMMENT ON COLUMN product_comparisons.comparison_name IS 'Optional user-defined label for this comparison snapshot.';
```

---

### 9. `ml_experiments`

MLflow-style experiment tracking table. Records every model training run with its hyperparameters, evaluation metrics, and artefact paths.

```sql
CREATE TABLE ml_experiments (
    id                          UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    experiment_name             VARCHAR(255)    NOT NULL,
    algorithm                   VARCHAR(100)    NOT NULL,   -- e.g. 'RandomForest', 'XGBoost', 'LogisticRegression'
    task_type                   VARCHAR(30)     NOT NULL
                                    CHECK (task_type IN (
                                        'classification',
                                        'regression',
                                        'clustering'
                                    )),
    dataset_name                VARCHAR(100),
    dataset_version             VARCHAR(20),

    -- Hyperparameters (arbitrary JSON — varies per algorithm)
    hyperparameters             JSONB,

    -- Evaluation metrics
    accuracy                    DECIMAL(8, 6)   CHECK (accuracy    BETWEEN 0 AND 1),
    precision_score             DECIMAL(8, 6)   CHECK (precision_score BETWEEN 0 AND 1),
    recall                      DECIMAL(8, 6)   CHECK (recall      BETWEEN 0 AND 1),
    f1_score                    DECIMAL(8, 6)   CHECK (f1_score    BETWEEN 0 AND 1),
    roc_auc                     DECIMAL(8, 6)   CHECK (roc_auc     BETWEEN 0 AND 1),

    -- Detailed artefacts
    confusion_matrix            JSONB,          -- [[TP,FP],[FN,TN]] or multi-class equivalent
    cv_results                  JSONB,          -- Cross-validation fold-by-fold scores
    gridsearch_results          JSONB,          -- Full GridSearchCV results dataframe as JSON

    -- Data split sizes
    training_samples            INTEGER         CHECK (training_samples > 0),
    test_samples                INTEGER         CHECK (test_samples > 0),

    -- Runtime
    training_duration_seconds   DECIMAL(10, 2)  CHECK (training_duration_seconds >= 0),

    -- Model artefact
    model_file_path             TEXT,           -- e.g. 's3://nutriscan-models/v2.3.1/model.pkl'
    is_production_model         BOOLEAN         NOT NULL DEFAULT FALSE,

    notes                       TEXT,
    trained_at                  TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

    CONSTRAINT mle_experiment_name_nonempty CHECK (LENGTH(TRIM(experiment_name)) > 0)
);

COMMENT ON TABLE  ml_experiments                        IS 'Training run log for every ML experiment (similar to MLflow runs).';
COMMENT ON COLUMN ml_experiments.hyperparameters        IS 'JSONB: {"n_estimators": 200, "max_depth": 6, "learning_rate": 0.1}';
COMMENT ON COLUMN ml_experiments.confusion_matrix       IS 'JSONB: [[85,10,5],[8,70,12],[3,7,90]] for multi-class output.';
COMMENT ON COLUMN ml_experiments.is_production_model    IS 'TRUE for the single model currently served in the production API.';
COMMENT ON COLUMN ml_experiments.model_file_path        IS 'S3 / local path to the serialised model file (joblib/pickle).';
```

---

### 10. `chat_messages`

Persists every message in the AI nutritionist chat interface. Supports multi-product and product-agnostic conversations, grouped by `session_id`.

```sql
CREATE TABLE chat_messages (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID        NOT NULL
                    REFERENCES users(id) ON DELETE CASCADE,
    session_id  UUID        NOT NULL,       -- Groups messages into a conversation thread
    product_id  UUID
                    REFERENCES products(id) ON DELETE SET NULL,  -- Optional product context
    role        VARCHAR(10) NOT NULL
                    CHECK (role IN ('user', 'assistant')),
    content     TEXT        NOT NULL,
    tokens_used INTEGER     CHECK (tokens_used IS NULL OR tokens_used >= 0),
    model_used  VARCHAR(100),               -- e.g. 'gemini-1.5-pro', 'gemini-2.0-flash'
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT cm_content_nonempty CHECK (LENGTH(TRIM(content)) > 0)
);

COMMENT ON TABLE  chat_messages             IS 'AI nutritionist conversation history, grouped by session.';
COMMENT ON COLUMN chat_messages.session_id  IS 'Client-generated UUID grouping messages into a single conversation thread.';
COMMENT ON COLUMN chat_messages.product_id  IS 'Optional: the product this message pertains to (NULL for general queries).';
COMMENT ON COLUMN chat_messages.tokens_used IS 'LLM token consumption for this response turn (NULL for user messages).';
COMMENT ON COLUMN chat_messages.model_used  IS 'The LLM model identifier used to generate this assistant response.';
```

---

### 11. `refresh_tokens`

Stores hashed JWT refresh tokens for the sliding-window session system. Tokens are stored as SHA-256 hashes — the plaintext is never persisted.

```sql
CREATE TABLE refresh_tokens (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID        NOT NULL
                    REFERENCES users(id) ON DELETE CASCADE,
    token_hash  VARCHAR(255) NOT NULL,
    expires_at  TIMESTAMPTZ NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    revoked_at  TIMESTAMPTZ,               -- NULL = still valid; non-NULL = revoked

    CONSTRAINT rt_token_hash_unique UNIQUE (token_hash),
    CONSTRAINT rt_expires_after_created CHECK (expires_at > created_at)
);

COMMENT ON TABLE  refresh_tokens            IS 'SHA-256 hashed refresh tokens for JWT sliding-window authentication.';
COMMENT ON COLUMN refresh_tokens.token_hash IS 'SHA-256(plaintext_token). Plaintext token sent to client only once at issue.';
COMMENT ON COLUMN refresh_tokens.revoked_at IS 'Non-NULL when the token was explicitly logged out or rotated.';
```

---

### 12. `email_verifications`

One-time tokens issued when a new user registers or requests a re-verification email.

```sql
CREATE TABLE email_verifications (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID        NOT NULL
                    REFERENCES users(id) ON DELETE CASCADE,
    token       VARCHAR(255) NOT NULL,     -- URL-safe random token (not hashed — short-lived)
    expires_at  TIMESTAMPTZ NOT NULL,
    verified_at TIMESTAMPTZ,              -- Stamped when the link is successfully clicked
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT ev_token_unique         UNIQUE (token),
    CONSTRAINT ev_expires_after_create CHECK (expires_at > created_at),
    CONSTRAINT ev_verified_after_create CHECK (verified_at IS NULL OR verified_at >= created_at)
);

COMMENT ON TABLE  email_verifications           IS 'One-time email verification tokens (expire in 24 hours).';
COMMENT ON COLUMN email_verifications.token     IS 'Cryptographically random URL-safe token included in the verification link.';
COMMENT ON COLUMN email_verifications.verified_at IS 'Non-NULL once the user clicked the link and verified their email.';
```

---

### 13. `password_resets`

Hashed one-time tokens for the "forgot password" flow. Each token is single-use and expires after 1 hour.

```sql
CREATE TABLE password_resets (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID        NOT NULL
                    REFERENCES users(id) ON DELETE CASCADE,
    token_hash  VARCHAR(255) NOT NULL,     -- SHA-256 of the plaintext reset token
    expires_at  TIMESTAMPTZ NOT NULL,
    used_at     TIMESTAMPTZ,              -- Stamped once the token is consumed
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT pr_token_hash_unique       UNIQUE (token_hash),
    CONSTRAINT pr_expires_after_created   CHECK (expires_at > created_at),
    CONSTRAINT pr_used_after_created      CHECK (used_at IS NULL OR used_at >= created_at)
);

COMMENT ON TABLE  password_resets           IS 'Single-use password reset tokens (expire in 1 hour).';
COMMENT ON COLUMN password_resets.token_hash IS 'SHA-256(plaintext_token). Plaintext sent in email, never stored.';
COMMENT ON COLUMN password_resets.used_at   IS 'Non-NULL once the token has been successfully consumed.';
```

---

## Indexes

Indexes are created separately from table definitions to keep the CREATE TABLE statements readable and to allow CONCURRENTLY builds in production.

```sql
-- ============================================================
-- users
-- ============================================================

-- Primary lookup by email (login)
CREATE UNIQUE INDEX idx_users_email
    ON users (LOWER(email));

-- Filter active users efficiently
CREATE INDEX idx_users_is_active
    ON users (is_active)
    WHERE is_active = TRUE;

-- Admin dashboard: users by registration date
CREATE INDEX idx_users_created_at
    ON users (created_at DESC);

-- ============================================================
-- products
-- ============================================================

-- Barcode lookup (most common query path)
CREATE UNIQUE INDEX idx_products_barcode
    ON products (barcode)
    WHERE barcode IS NOT NULL;

-- Open Food Facts ID lookup
CREATE INDEX idx_products_off_id
    ON products (off_id)
    WHERE off_id IS NOT NULL;

-- Category filtering
CREATE INDEX idx_products_category
    ON products (category, sub_category);

-- Full-text search on product name and brand
CREATE INDEX idx_products_name_trgm
    ON products USING GIN (name gin_trgm_ops);

CREATE INDEX idx_products_brand_trgm
    ON products USING GIN (brand gin_trgm_ops);

-- Verified products filter
CREATE INDEX idx_products_is_verified
    ON products (is_verified)
    WHERE is_verified = TRUE;

-- Data source breakdown
CREATE INDEX idx_products_data_source
    ON products (data_source);

-- Completeness score for data quality dashboards
CREATE INDEX idx_products_completeness
    ON products (data_completeness_score DESC NULLS LAST);

-- Updated-at for cache invalidation
CREATE INDEX idx_products_updated_at
    ON products (updated_at DESC);

-- ============================================================
-- nutrition_facts
-- ============================================================

-- Primary join from products
CREATE INDEX idx_nf_product_id
    ON nutrition_facts (product_id);

-- ML-predicted rows (for retraining pipelines)
CREATE INDEX idx_nf_ml_predicted
    ON nutrition_facts (is_ml_predicted)
    WHERE is_ml_predicted = TRUE;

-- Per-basis queries
CREATE INDEX idx_nf_per_100g
    ON nutrition_facts (product_id, per_100g)
    WHERE per_100g = TRUE;

-- ============================================================
-- ingredients
-- ============================================================

-- All ingredients for a product (ordered)
CREATE INDEX idx_ingredients_product_id
    ON ingredients (product_id, sort_order ASC);

-- Allergen filter
CREATE INDEX idx_ingredients_is_allergen
    ON ingredients (is_allergen, allergen_type)
    WHERE is_allergen = TRUE;

-- Additive category filter
CREATE INDEX idx_ingredients_category
    ON ingredients (category);

-- INS / E-number lookups
CREATE INDEX idx_ingredients_ins_number
    ON ingredients (ins_number)
    WHERE ins_number IS NOT NULL;

CREATE INDEX idx_ingredients_e_number
    ON ingredients (e_number)
    WHERE e_number IS NOT NULL;

-- ============================================================
-- user_scans
-- ============================================================

-- User scan history (most recent first)
CREATE INDEX idx_user_scans_user_id
    ON user_scans (user_id, scanned_at DESC);

-- Product scan frequency (analytics)
CREATE INDEX idx_user_scans_product_id
    ON user_scans (product_id)
    WHERE product_id IS NOT NULL;

-- Scan method breakdown
CREATE INDEX idx_user_scans_method
    ON user_scans (scan_method, scanned_at DESC);

-- Time-range analytics
CREATE INDEX idx_user_scans_scanned_at
    ON user_scans (scanned_at DESC);

-- ============================================================
-- saved_products
-- ============================================================

-- User's saved list (most recently saved first)
CREATE INDEX idx_saved_products_user_id
    ON saved_products (user_id, saved_at DESC);

-- Product-level save count
CREATE INDEX idx_saved_products_product_id
    ON saved_products (product_id);

-- ============================================================
-- ml_predictions
-- ============================================================

-- Latest prediction per product
CREATE INDEX idx_mlp_product_model
    ON ml_predictions (product_id, model_name, model_version, predicted_at DESC);

-- Production model queries
CREATE INDEX idx_mlp_model_version
    ON ml_predictions (model_name, model_version);

-- High-confidence predictions filter
CREATE INDEX idx_mlp_confidence
    ON ml_predictions (confidence DESC NULLS LAST);

-- JSONB index for SHAP feature queries
CREATE INDEX idx_mlp_shap_values
    ON ml_predictions USING GIN (shap_values jsonb_path_ops);

-- ============================================================
-- product_comparisons
-- ============================================================

-- User's comparison history
CREATE INDEX idx_pc_user_id
    ON product_comparisons (user_id, created_at DESC);

-- GIN index allows querying: WHERE product_ids @> ARRAY['{uuid}'::uuid]
CREATE INDEX idx_pc_product_ids_gin
    ON product_comparisons USING GIN (product_ids);

-- ============================================================
-- ml_experiments
-- ============================================================

-- Production model lookup
CREATE INDEX idx_mle_production
    ON ml_experiments (is_production_model)
    WHERE is_production_model = TRUE;

-- Best model ranking by F1
CREATE INDEX idx_mle_f1_score
    ON ml_experiments (f1_score DESC NULLS LAST);

-- Algorithm comparisons
CREATE INDEX idx_mle_algorithm
    ON ml_experiments (algorithm, task_type);

-- ============================================================
-- chat_messages
-- ============================================================

-- Conversation thread retrieval
CREATE INDEX idx_cm_session_id
    ON chat_messages (session_id, created_at ASC);

-- User's chat history
CREATE INDEX idx_cm_user_id
    ON chat_messages (user_id, created_at DESC);

-- Product-scoped chat
CREATE INDEX idx_cm_product_id
    ON chat_messages (product_id)
    WHERE product_id IS NOT NULL;

-- ============================================================
-- refresh_tokens
-- ============================================================

-- Token validation (most frequent query)
CREATE UNIQUE INDEX idx_rt_token_hash
    ON refresh_tokens (token_hash);

-- Active tokens per user (for "log out all devices")
CREATE INDEX idx_rt_user_id_active
    ON refresh_tokens (user_id, expires_at)
    WHERE revoked_at IS NULL;

-- ============================================================
-- email_verifications
-- ============================================================

-- Token lookup (clicked from email link)
CREATE UNIQUE INDEX idx_ev_token
    ON email_verifications (token);

-- Pending verifications per user
CREATE INDEX idx_ev_user_id
    ON email_verifications (user_id, created_at DESC);

-- ============================================================
-- password_resets
-- ============================================================

-- Token validation
CREATE UNIQUE INDEX idx_pr_token_hash
    ON password_resets (token_hash);

-- Active resets per user
CREATE INDEX idx_pr_user_id_active
    ON password_resets (user_id, expires_at)
    WHERE used_at IS NULL;
```

---

## Views

Convenience views to avoid repeating common JOIN patterns in application queries.

```sql
-- ----------------------------------------------------------------
-- v_product_summary
-- Full product card: product + latest nutrition facts (per 100g)
-- ----------------------------------------------------------------
CREATE OR REPLACE VIEW v_product_summary AS
SELECT
    p.id,
    p.barcode,
    p.name,
    p.brand,
    p.category,
    p.sub_category,
    p.image_url,
    p.serving_size,
    p.serving_unit,
    p.data_source,
    p.is_verified,
    p.data_completeness_score,
    p.created_at,
    p.updated_at,
    nf.calories,
    nf.protein,
    nf.carbohydrates,
    nf.sugar,
    nf.dietary_fiber,
    nf.total_fat,
    nf.saturated_fat,
    nf.sodium,
    nf.is_ml_predicted,
    nf.prediction_confidence
FROM products p
LEFT JOIN LATERAL (
    SELECT *
    FROM nutrition_facts
    WHERE product_id = p.id AND per_100g = TRUE
    ORDER BY created_at DESC
    LIMIT 1
) nf ON TRUE;

COMMENT ON VIEW v_product_summary IS
    'Product card view joining the most recent per-100g nutrition facts row.';

-- ----------------------------------------------------------------
-- v_user_scan_history
-- User scan log enriched with product names
-- ----------------------------------------------------------------
CREATE OR REPLACE VIEW v_user_scan_history AS
SELECT
    us.id           AS scan_id,
    us.user_id,
    us.scanned_at,
    us.scan_method,
    p.id            AS product_id,
    p.name          AS product_name,
    p.brand         AS product_brand,
    p.image_url     AS product_image_url,
    p.category      AS product_category
FROM user_scans us
LEFT JOIN products p ON us.product_id = p.id;

COMMENT ON VIEW v_user_scan_history IS
    'Scan audit log enriched with product identifiers for history UI.';

-- ----------------------------------------------------------------
-- v_production_model
-- Always returns the single row for the currently deployed model
-- ----------------------------------------------------------------
CREATE OR REPLACE VIEW v_production_model AS
SELECT *
FROM ml_experiments
WHERE is_production_model = TRUE
ORDER BY trained_at DESC
LIMIT 1;

COMMENT ON VIEW v_production_model IS
    'Single-row view of the currently production-deployed ML model.';
```

---

## Triggers & Functions

```sql
-- ============================================================
-- Auto-update updated_at on row change
-- ============================================================
CREATE OR REPLACE FUNCTION fn_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE TRIGGER tg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE TRIGGER tg_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE TRIGGER tg_nutrition_facts_updated_at
    BEFORE UPDATE ON nutrition_facts
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

-- ============================================================
-- Lowercase email on insert/update
-- ============================================================
CREATE OR REPLACE FUNCTION fn_lowercase_email()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.email = LOWER(TRIM(NEW.email));
    RETURN NEW;
END;
$$;

CREATE TRIGGER tg_users_lowercase_email
    BEFORE INSERT OR UPDATE OF email ON users
    FOR EACH ROW EXECUTE FUNCTION fn_lowercase_email();

-- ============================================================
-- Enforce only one is_production_model = TRUE at a time
-- ============================================================
CREATE OR REPLACE FUNCTION fn_enforce_single_production_model()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.is_production_model = TRUE THEN
        UPDATE ml_experiments
        SET    is_production_model = FALSE
        WHERE  id != NEW.id
          AND  is_production_model = TRUE;
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER tg_single_production_model
    BEFORE INSERT OR UPDATE OF is_production_model ON ml_experiments
    FOR EACH ROW
    WHEN (NEW.is_production_model = TRUE)
    EXECUTE FUNCTION fn_enforce_single_production_model();
```

---

## Redis Schema

Redis 7 is used exclusively for ephemeral, time-bounded data. All keys include a TTL enforced at write time. No critical data lives only in Redis; it is always a cache or rate-limit counter on top of PostgreSQL state.

### Key Patterns

| Key Pattern | Type | TTL | Description |
|---|---|---|---|
| `session:{token_hash}` | String | 7 days | Maps a hashed access token → user UUID. Invalidated on logout. |
| `user:{user_id}:profile` | String (JSON) | 15 min | Cached serialised user profile to avoid repeated DB reads. |
| `product:off:{barcode}` | String (JSON) | 24 hours | Open Food Facts API response cache, keyed by barcode. |
| `product:{product_id}:summary` | String (JSON) | 1 hour | Pre-rendered product summary JSON (v_product_summary equivalent). |
| `rate_limit:{user_id}:{endpoint}` | String (integer) | 1 hour | Sliding-window request counter per user per endpoint. |
| `rate_limit:ip:{ip_address}:{endpoint}` | String (integer) | 15 min | IP-level rate limiting for unauthenticated endpoints. |
| `ml_prediction:{product_id}:{model_version}` | String (JSON) | 1 hour | Cached ML inference result to avoid re-running the model. |
| `chat_session:{session_id}:history` | List | 24 hours | Ordered list of message JSON objects for the active session. |
| `barcode_lock:{barcode}` | String | 30 sec | Distributed mutex — prevents concurrent OFF API calls for same barcode. |

### Example Redis Commands

```bash
# Session management
SET "session:sha256_token_hash" "550e8400-e29b-41d4-a716-446655440000" EX 604800
GET "session:sha256_token_hash"
DEL "session:sha256_token_hash"   # logout

# Product cache
SET "product:off:8901234567890" '{"id":"...","name":"...","calories":250}' EX 86400
EXISTS "product:off:8901234567890"

# Rate limiting (sliding window)
INCR "rate_limit:550e8400:scan"
EXPIRE "rate_limit:550e8400:scan" 3600
GET "rate_limit:550e8400:scan"

# ML prediction cache
SET "ml_prediction:prod-uuid:v2.3.1" '{"class":"B","confidence":0.84}' EX 3600

# Distributed lock (Redlock pattern, single-node simplified)
SET "barcode_lock:8901234567890" "worker-1" NX EX 30
```

---

## Entity Relationship Diagram

```
users
  ├── user_scans          (user_id → users.id)
  ├── saved_products      (user_id → users.id)
  ├── product_comparisons (user_id → users.id)
  ├── chat_messages       (user_id → users.id)
  ├── refresh_tokens      (user_id → users.id)
  ├── email_verifications (user_id → users.id)
  └── password_resets     (user_id → users.id)

products
  ├── nutrition_facts     (product_id → products.id)
  ├── ingredients         (product_id → products.id)
  ├── user_scans          (product_id → products.id)
  ├── saved_products      (product_id → products.id)
  ├── ml_predictions      (product_id → products.id)
  └── chat_messages       (product_id → products.id)

ml_experiments            (standalone — no FK to products)
product_comparisons       (product_ids UUID[] — logical ref, no FK)
```

---

## Foreign Key Relationships

| FK Column | References | On Delete |
|---|---|---|
| `user_scans.user_id` | `users.id` | CASCADE |
| `user_scans.product_id` | `products.id` | SET NULL |
| `saved_products.user_id` | `users.id` | CASCADE |
| `saved_products.product_id` | `products.id` | CASCADE |
| `nutrition_facts.product_id` | `products.id` | CASCADE |
| `ingredients.product_id` | `products.id` | CASCADE |
| `ml_predictions.product_id` | `products.id` | CASCADE |
| `product_comparisons.user_id` | `users.id` | CASCADE |
| `chat_messages.user_id` | `users.id` | CASCADE |
| `chat_messages.product_id` | `products.id` | SET NULL |
| `refresh_tokens.user_id` | `users.id` | CASCADE |
| `email_verifications.user_id` | `users.id` | CASCADE |
| `password_resets.user_id` | `users.id` | CASCADE |

> [!NOTE]
> `product_comparisons.product_ids` is a `UUID[]` array column. It holds logical references to `products.id` but no foreign key constraint is enforced at the database level. Orphan IDs should be validated at the application layer when reading comparisons.

---

## SQLAlchemy Models

Python 3.11+ with SQLAlchemy 2.x mapped classes using the `DeclarativeBase` style.

```python
# nutriscan/db/base.py
from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import MetaData
from sqlalchemy.orm import DeclarativeBase, MappedColumn, mapped_column
from sqlalchemy.types import TIMESTAMP

# Naming convention for auto-generated constraint names (Alembic-friendly)
NAMING_CONVENTION: dict = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention=NAMING_CONVENTION)
```

```python
# nutriscan/db/models/user.py
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional, List, TYPE_CHECKING

from sqlalchemy import (
    Boolean, CheckConstraint, String, TIMESTAMP, text
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from nutriscan.db.base import Base

if TYPE_CHECKING:
    from nutriscan.db.models.refresh_token import RefreshToken
    from nutriscan.db.models.user_scan import UserScan
    from nutriscan.db.models.saved_product import SavedProduct
    from nutriscan.db.models.chat_message import ChatMessage


class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        CheckConstraint("role IN ('user', 'admin')", name="users_role_check"),
        CheckConstraint(
            "email ~* '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$'",
            name="users_email_format",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()"),
    )
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(20), nullable=False, server_default="user")
    is_verified: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default=text("FALSE"))
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default=text("TRUE"))
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("NOW()")
    )
    updated_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("NOW()")
    )
    last_login: Mapped[Optional[datetime]] = mapped_column(TIMESTAMP(timezone=True), nullable=True)

    # Relationships
    refresh_tokens: Mapped[List["RefreshToken"]] = relationship(back_populates="user", cascade="all, delete-orphan")
    scans: Mapped[List["UserScan"]] = relationship(back_populates="user", cascade="all, delete-orphan")
    saved_products: Mapped[List["SavedProduct"]] = relationship(back_populates="user", cascade="all, delete-orphan")
    chat_messages: Mapped[List["ChatMessage"]] = relationship(back_populates="user", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<User id={self.id} email={self.email!r} role={self.role!r}>"
```

```python
# nutriscan/db/models/product.py
from __future__ import annotations

import uuid
from datetime import datetime
from decimal import Decimal
from typing import Optional, List, TYPE_CHECKING

from sqlalchemy import (
    Boolean, CheckConstraint, Numeric, String, TIMESTAMP, text
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from nutriscan.db.base import Base

if TYPE_CHECKING:
    from nutriscan.db.models.nutrition_facts import NutritionFacts
    from nutriscan.db.models.ingredient import Ingredient
    from nutriscan.db.models.ml_prediction import MLPrediction


class Product(Base):
    __tablename__ = "products"
    __table_args__ = (
        CheckConstraint(
            "data_source IN ('open_food_facts','manual','ocr','nutritionix')",
            name="products_data_source_check",
        ),
        CheckConstraint(
            "data_completeness_score BETWEEN 0 AND 100",
            name="products_completeness_range",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()")
    )
    barcode: Mapped[Optional[str]] = mapped_column(String(50), unique=True, nullable=True)
    name: Mapped[str] = mapped_column(String(500), nullable=False)
    brand: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    category: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    sub_category: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    image_url: Mapped[Optional[str]] = mapped_column(nullable=True)
    serving_size: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    serving_unit: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    data_source: Mapped[Optional[str]] = mapped_column(String(30), nullable=True)
    is_verified: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default=text("FALSE"))
    off_id: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    off_url: Mapped[Optional[str]] = mapped_column(nullable=True)
    data_completeness_score: Mapped[Optional[Decimal]] = mapped_column(Numeric(5, 2), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("NOW()")
    )
    updated_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("NOW()")
    )

    # Relationships
    nutrition_facts: Mapped[List["NutritionFacts"]] = relationship(
        back_populates="product", cascade="all, delete-orphan"
    )
    ingredients: Mapped[List["Ingredient"]] = relationship(
        back_populates="product",
        cascade="all, delete-orphan",
        order_by="Ingredient.sort_order",
    )
    ml_predictions: Mapped[List["MLPrediction"]] = relationship(
        back_populates="product", cascade="all, delete-orphan"
    )

    def __repr__(self) -> str:
        return f"<Product id={self.id} barcode={self.barcode!r} name={self.name!r}>"
```

```python
# nutriscan/db/models/nutrition_facts.py
from __future__ import annotations

import uuid
from datetime import datetime
from decimal import Decimal
from typing import Optional, TYPE_CHECKING

from sqlalchemy import Boolean, CheckConstraint, ForeignKey, Numeric, String, TIMESTAMP, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from nutriscan.db.base import Base

if TYPE_CHECKING:
    from nutriscan.db.models.product import Product


class NutritionFacts(Base):
    __tablename__ = "nutrition_facts"
    __table_args__ = (
        CheckConstraint("calories IS NULL OR calories >= 0", name="nf_calories_positive"),
        CheckConstraint("sodium   IS NULL OR sodium   >= 0", name="nf_sodium_positive"),
        CheckConstraint(
            "prediction_confidence IS NULL OR prediction_confidence BETWEEN 0 AND 1",
            name="nf_confidence_range",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()")
    )
    product_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("products.id", ondelete="CASCADE"), nullable=False
    )
    per_100g: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default=text("TRUE"))
    per_serving: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default=text("FALSE"))

    calories: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    protein: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    carbohydrates: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    sugar: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    added_sugar: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    dietary_fiber: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    total_fat: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    saturated_fat: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    trans_fat: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    cholesterol: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    sodium: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    potassium: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    vitamin_a: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    vitamin_c: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    calcium: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    iron: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)

    is_ml_predicted: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default=text("FALSE"))
    prediction_confidence: Mapped[Optional[Decimal]] = mapped_column(Numeric(5, 4), nullable=True)
    data_source: Mapped[Optional[str]] = mapped_column(String(30), nullable=True)
    created_at: Mapped[datetime] = mapped_column(TIMESTAMP(timezone=True), server_default=text("NOW()"))
    updated_at: Mapped[datetime] = mapped_column(TIMESTAMP(timezone=True), server_default=text("NOW()"))

    product: Mapped["Product"] = relationship(back_populates="nutrition_facts")

    def __repr__(self) -> str:
        return (
            f"<NutritionFacts product_id={self.product_id} "
            f"per_100g={self.per_100g} calories={self.calories}>"
        )
```

```python
# nutriscan/db/models/ml_experiment.py
from __future__ import annotations

import uuid
from datetime import datetime
from decimal import Decimal
from typing import Any, Optional

from sqlalchemy import Boolean, CheckConstraint, Integer, Numeric, String, TIMESTAMP, text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column

from nutriscan.db.base import Base


class MLExperiment(Base):
    __tablename__ = "ml_experiments"
    __table_args__ = (
        CheckConstraint(
            "task_type IN ('classification','regression','clustering')",
            name="mle_task_type_check",
        ),
        CheckConstraint("accuracy       BETWEEN 0 AND 1", name="mle_accuracy_range"),
        CheckConstraint("precision_score BETWEEN 0 AND 1", name="mle_precision_range"),
        CheckConstraint("recall         BETWEEN 0 AND 1", name="mle_recall_range"),
        CheckConstraint("f1_score       BETWEEN 0 AND 1", name="mle_f1_range"),
        CheckConstraint("roc_auc        BETWEEN 0 AND 1", name="mle_roc_auc_range"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()")
    )
    experiment_name: Mapped[str] = mapped_column(String(255), nullable=False)
    algorithm: Mapped[str] = mapped_column(String(100), nullable=False)
    task_type: Mapped[str] = mapped_column(String(30), nullable=False)
    dataset_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    dataset_version: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    hyperparameters: Mapped[Optional[Any]] = mapped_column(JSONB, nullable=True)
    accuracy: Mapped[Optional[Decimal]] = mapped_column(Numeric(8, 6), nullable=True)
    precision_score: Mapped[Optional[Decimal]] = mapped_column(Numeric(8, 6), nullable=True)
    recall: Mapped[Optional[Decimal]] = mapped_column(Numeric(8, 6), nullable=True)
    f1_score: Mapped[Optional[Decimal]] = mapped_column(Numeric(8, 6), nullable=True)
    roc_auc: Mapped[Optional[Decimal]] = mapped_column(Numeric(8, 6), nullable=True)
    confusion_matrix: Mapped[Optional[Any]] = mapped_column(JSONB, nullable=True)
    cv_results: Mapped[Optional[Any]] = mapped_column(JSONB, nullable=True)
    gridsearch_results: Mapped[Optional[Any]] = mapped_column(JSONB, nullable=True)
    training_samples: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    test_samples: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    training_duration_seconds: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    model_file_path: Mapped[Optional[str]] = mapped_column(nullable=True)
    is_production_model: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default=text("FALSE"))
    notes: Mapped[Optional[str]] = mapped_column(nullable=True)
    trained_at: Mapped[datetime] = mapped_column(TIMESTAMP(timezone=True), server_default=text("NOW()"))

    def __repr__(self) -> str:
        return (
            f"<MLExperiment name={self.experiment_name!r} "
            f"algo={self.algorithm!r} f1={self.f1_score} prod={self.is_production_model}>"
        )
```

```python
# nutriscan/db/models/refresh_token.py
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional, TYPE_CHECKING

from sqlalchemy import ForeignKey, String, TIMESTAMP, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from nutriscan.db.base import Base

if TYPE_CHECKING:
    from nutriscan.db.models.user import User


class RefreshToken(Base):
    __tablename__ = "refresh_tokens"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()")
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    token_hash: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    expires_at: Mapped[datetime] = mapped_column(TIMESTAMP(timezone=True), nullable=False)
    created_at: Mapped[datetime] = mapped_column(TIMESTAMP(timezone=True), server_default=text("NOW()"))
    revoked_at: Mapped[Optional[datetime]] = mapped_column(TIMESTAMP(timezone=True), nullable=True)

    user: Mapped["User"] = relationship(back_populates="refresh_tokens")

    @property
    def is_valid(self) -> bool:
        """Returns True when the token has not been revoked and has not expired."""
        from datetime import timezone
        now = datetime.now(tz=timezone.utc)
        return self.revoked_at is None and self.expires_at > now

    def __repr__(self) -> str:
        return f"<RefreshToken user_id={self.user_id} valid={self.is_valid}>"
```

---

## Migration Strategy

Database schema changes are managed with **Alembic**. All migrations are version-controlled in `alembic/versions/`.

```bash
# Generate a new migration (auto-detect ORM changes)
alembic revision --autogenerate -m "add_product_allergen_flag"

# Apply all pending migrations
alembic upgrade head

# Roll back one migration
alembic downgrade -1

# Show current revision
alembic current

# Show migration history
alembic history --verbose
```

### Migration Conventions

| Rule | Detail |
|---|---|
| Never edit a merged migration | Create a new one; edit only the latest uncommitted one |
| Use `op.execute()` for data migrations | Avoid calling Python model code inside migrations |
| Use `CONCURRENTLY` for index builds | Wrap in `with op.get_context().autocommit_block()` |
| Test rollback | Every `upgrade()` must have a working `downgrade()` |
| Zero-downtime changes | Add columns as nullable first; backfill; add NOT NULL constraint separately |

---

## Performance Notes

> [!TIP]
> Run `EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)` on slow queries before adding indexes. PostgreSQL's query planner often chooses differently than expected.

| Concern | Mitigation |
|---|---|
| `products` full-text search | `pg_trgm` GIN index on `name` and `brand`; use `name ILIKE '%query%'` or `name % 'query'` |
| `user_scans` table growth | Partition by `scanned_at` range (monthly) once table exceeds 50M rows |
| `chat_messages` table growth | Archive sessions older than 90 days to a cold storage table or S3 |
| Stale product cache | Redis TTL 24 h + explicit `DEL product:{id}:summary` on product update |
| ML prediction cost | Cache in Redis for 1 h; re-run only on new model version or product update |
| Connection pool exhaustion | PgBouncer in transaction mode; max 20 connections per app instance |
| Vacuum / bloat | Regular `VACUUM ANALYZE`; autovacuum tuned for high-churn tables (`user_scans`, `refresh_tokens`) |
| UUID index fragmentation | Use `gen_random_uuid()` and accept mild fragmentation, or switch to UUIDv7 (time-ordered) for new tables |
