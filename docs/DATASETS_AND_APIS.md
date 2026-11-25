# NutriScan AI – Datasets and External APIs

> **Last Updated:** November 2026  
> **Maintainer:** NutriScan AI Team  
> **Document Version:** 1.0

---

## Table of Contents

1. [Primary Dataset: Open Food Facts](#1-primary-dataset-open-food-facts)
2. [Open Food Facts Product API](#2-open-food-facts-product-api)
3. [Nutritionix API (Optional Supplementary)](#3-nutritionix-api-optional-supplementary)
4. [Google Vision API (Optional OCR)](#4-google-vision-api-optional-ocr)
5. [Tesseract OCR (Primary OCR)](#5-tesseract-ocr-primary-ocr)
6. [ZXing – Frontend Barcode / QR Library](#6-zxing--frontend-barcode--qr-library)
7. [Data Attribution Requirements](#7-data-attribution-requirements)
8. [Environment Variables for API Keys](#8-environment-variables-for-api-keys)
9. [Caching and Rate-Limit Strategy](#9-caching-and-rate-limit-strategy)
10. [Data Flow Architecture](#10-data-flow-architecture)
11. [Offline Fallback Strategy](#11-offline-fallback-strategy)
12. [Data Privacy and Compliance](#12-data-privacy-and-compliance)

---

## 1. Primary Dataset: Open Food Facts

### 1.1 Overview

| Property        | Value                                              |
|-----------------|----------------------------------------------------|
| **Name**        | Open Food Facts                                    |
| **Website**     | https://world.openfoodfacts.org                    |
| **License**     | Open Database License (ODbL) v1.0                  |
| **Formats**     | CSV, JSON, MongoDB BSON dump, Parquet (community)  |
| **Download**    | https://world.openfoodfacts.org/data               |
| **Update Freq** | Daily delta exports; monthly full dump             |
| **Language**    | Multilingual (en, fr, de, es, pt, ar, zh, …)      |
| **Maintainer**  | Open Food Facts (non-profit)                       |
| **Community**   | https://github.com/openfoodfacts                   |

Open Food Facts is a free, open, collaborative database of food products from around the world.
Contributors scan product barcodes and manually enter or photograph nutritional labels.
The project is built on a Wikipedia-style model — anyone can add, edit, and improve products.

NutriScan AI uses Open Food Facts as its **primary offline/batch dataset** for:
- Pre-training and validating the NutriScore prediction model
- Populating a local product cache for fast barcode lookups
- Computing category-level nutritional averages for comparison features

---

### 1.2 Dataset Size

| Scope                                     | Approximate Count      |
|-------------------------------------------|------------------------|
| Total products (all countries, all langs) | 3,000,000+             |
| Products with valid barcode (EAN/UPC)     | ~2,800,000             |
| Products with ≥ 5 nutritional fields      | ~1,200,000             |
| Products after quality filtering (see §1.5)| ~200,000 – 500,000    |
| English-language products                 | ~400,000               |
| Products with Nutri-Score label           | ~600,000               |
| Products with Nova group label            | ~350,000               |

> **Note:** The filtered count varies depending on which fields your model requires.
> For NutriScore prediction, the minimum required fields are:
> `energy_100g`, `fat_100g`, `saturated-fat_100g`, `sugars_100g`,
> `fiber_100g`, `proteins_100g`, `sodium_100g`, and at least one of
> `fruits-vegetables-nuts_100g` or `pnns_groups_1`.

---

### 1.3 Key Columns Used

The CSV export contains 180+ columns. The table below documents every column
actively used by NutriScan AI, organized by category.

#### 1.3.1 Product Identification

| Column Name         | Type   | Example Value       | Usage in NutriScan AI                            |
|---------------------|--------|---------------------|--------------------------------------------------|
| `code`              | string | `3017620422003`     | Primary key, barcode lookup                      |
| `url`               | string | `https://world...`  | Deep-link to product page (attribution)          |
| `product_name`      | string | `Nutella`           | Display name in UI                               |
| `product_name_en`   | string | `Nutella`           | English-normalized display name                  |
| `abbreviated_product_name` | string | `NUT`      | Short label for compact UI cards                 |
| `generic_name`      | string | `Hazelnut spread`   | Category/type description                        |
| `brands`            | string | `Ferrero`           | Brand filter feature                             |
| `brands_tags`       | string | `ferrero`           | Normalized brand tag for grouping                |
| `categories`        | string | `Spreads, ...`      | Category hierarchy display                       |
| `categories_tags`   | string | `en:spreads`        | Localized category filter                        |
| `pnns_groups_1`     | string | `Sugary snacks`     | PNNS level-1 for nutrient comparison             |
| `pnns_groups_2`     | string | `Chocolate products`| PNNS level-2 for nutrient comparison             |
| `main_category_en`  | string | `Spreads`           | Simplified category label                        |
| `countries_tags`    | string | `en:france`         | Country filter                                   |
| `image_url`         | string | `https://...jpg`    | Product image in UI                              |
| `image_front_url`   | string | `https://...jpg`    | Front-of-pack image                              |
| `image_nutrition_url`| string | `https://...jpg`   | Nutrition label image (OCR input)                |

#### 1.3.2 Nutritional Values (per 100 g / 100 ml)

| Column Name                     | Type    | Unit    | Usage                                      |
|---------------------------------|---------|---------|--------------------------------------------|
| `energy_100g`                   | float   | kJ      | NutriScore calculation (primary energy)    |
| `energy-kcal_100g`              | float   | kcal    | UI display; convert from kJ if missing     |
| `fat_100g`                      | float   | g       | NutriScore unfavorable component           |
| `saturated-fat_100g`            | float   | g       | NutriScore unfavorable component           |
| `monounsaturated-fat_100g`      | float   | g       | Detailed nutrition panel                   |
| `polyunsaturated-fat_100g`      | float   | g       | Detailed nutrition panel                   |
| `trans-fat_100g`                | float   | g       | Detailed nutrition panel                   |
| `cholesterol_100g`              | float   | mg      | Detailed nutrition panel                   |
| `carbohydrates_100g`            | float   | g       | Macro breakdown chart                      |
| `sugars_100g`                   | float   | g       | NutriScore unfavorable component           |
| `fiber_100g`                    | float   | g       | NutriScore favorable component             |
| `proteins_100g`                 | float   | g       | NutriScore favorable component             |
| `salt_100g`                     | float   | g       | Derived from sodium; display only          |
| `sodium_100g`                   | float   | g       | NutriScore unfavorable component           |
| `fruits-vegetables-nuts_100g`   | float   | %       | NutriScore favorable component (F/V/N)     |
| `vitamin-a_100g`                | float   | µg      | Micronutrient panel                        |
| `vitamin-c_100g`                | float   | mg      | Micronutrient panel                        |
| `vitamin-d_100g`                | float   | µg      | Micronutrient panel                        |
| `vitamin-e_100g`                | float   | mg      | Micronutrient panel                        |
| `vitamin-k_100g`                | float   | µg      | Micronutrient panel                        |
| `vitamin-b1_100g`               | float   | mg      | Micronutrient panel                        |
| `vitamin-b6_100g`               | float   | mg      | Micronutrient panel                        |
| `vitamin-b9_100g`               | float   | µg      | Micronutrient panel (folate)               |
| `vitamin-b12_100g`              | float   | µg      | Micronutrient panel                        |
| `calcium_100g`                  | float   | mg      | Micronutrient panel                        |
| `iron_100g`                     | float   | mg      | Micronutrient panel                        |
| `magnesium_100g`                | float   | mg      | Micronutrient panel                        |
| `zinc_100g`                     | float   | mg      | Micronutrient panel                        |
| `potassium_100g`                | float   | mg      | Micronutrient panel                        |

#### 1.3.3 Scores and Labels

| Column Name              | Type    | Values         | Usage                                 |
|--------------------------|---------|----------------|---------------------------------------|
| `nutriscore_score`       | integer | -15 to +40     | Ground-truth for model training       |
| `nutriscore_grade`       | string  | A / B / C / D / E | Display label; model target        |
| `nova_group`             | integer | 1 / 2 / 3 / 4 | Nova (processing level) display       |
| `ecoscore_score`         | integer | 0–100          | Environmental score display           |
| `ecoscore_grade`         | string  | A–E            | Environmental label                   |

---

### 1.4 Data Quality Issues

Open Food Facts is crowd-sourced, which creates the following quality challenges:

#### 1.4.1 Missing Values

The majority of products have incomplete nutritional data. Missingness rates for
key fields in the unfiltered dataset:

| Field                      | Approx. Missing % |
|----------------------------|-------------------|
| `fiber_100g`               | ~55%              |
| `fruits-vegetables-nuts_100g` | ~72%           |
| `vitamin-*_100g`           | ~80–95%           |
| `mineral-*_100g`           | ~75–90%           |
| `nova_group`               | ~65%              |
| `nutriscore_grade`         | ~45%              |

**Handling strategy:**
- For NutriScore calculation: use **median imputation** per `pnns_groups_2` category.
- For `fruits-vegetables-nuts_100g`: default to **0%** when missing (conservative).
- For micronutrients: mark as "Data not available" in UI; never impute.
- Drop rows where **more than 4** of the 7 required NutriScore fields are missing.

#### 1.4.2 Inconsistent Units

Some contributors enter values per serving rather than per 100 g, or mix up
units (e.g., mg instead of g for `sodium_100g`).

**Handling strategy:**
- **Normalize all values to per 100 g** using `serving_size` field when present.
- **Clip extreme outliers** using the IQR method (see §1.5.5).
- Reject products where `energy_100g` > 4000 kJ (physically impossible for food).
- Reject products where any macro (fat + carbs + protein) > 105 g (exceeds 100 g).

#### 1.4.3 Duplicate Barcodes

The same EAN-13 barcode can appear multiple times with different product data
(different countries, different sizes, or repeated submissions).

**Handling strategy:**
1. Group by `code` (barcode).
2. Keep the row with the **highest `completeness` score** (a column in the dataset).
3. If `completeness` is tied, keep the row with the most recent `last_modified_datetime`.

#### 1.4.4 Language Diversity

Product names and categories are entered in the contributor's native language,
creating multilingual noise.

**Handling strategy:**
- Filter to `lang == 'en'` **or** `product_name_en` is not null for English UI.
- Use `categories_tags` (which are normalized to `en:` prefix) for categorization,
  regardless of product language.
- Apply `langdetect` library to auto-detect language of `product_name` where `lang` is missing.

#### 1.4.5 Nutritional Outliers

Crowd-sourced entries often have typos (e.g., `sugars_100g = 1200` instead of 12.0).

**Clip thresholds per field (IQR method):**

| Field                    | Clip Max (practical) |
|--------------------------|----------------------|
| `energy_100g`            | 4000 kJ              |
| `fat_100g`               | 100 g                |
| `saturated-fat_100g`     | 80 g                 |
| `sugars_100g`            | 100 g                |
| `fiber_100g`             | 50 g                 |
| `proteins_100g`          | 100 g                |
| `sodium_100g`            | 10 g                 |
| `salt_100g`              | 25 g                 |

---

### 1.5 Preprocessing Steps

The full data cleaning pipeline is implemented in
`backend/data/preprocess_openfoodfacts.py`. Steps are executed sequentially.

#### Step 1 — Download Raw Data

```bash
# Download the full CSV export (compressed, ~1.5 GB)
wget https://static.openfoodfacts.org/data/en.openfoodfacts.org.products.csv.gz \
     -O data/raw/openfoodfacts_raw.csv.gz

# Or use the Python downloader
python backend/data/download_dataset.py --source openfoodfacts --output data/raw/
```

#### Step 2 — Initial Load and Column Selection

```python
import pandas as pd

REQUIRED_COLS = [
    "code", "product_name", "product_name_en", "brands", "categories_tags",
    "pnns_groups_1", "pnns_groups_2", "countries_tags", "lang",
    "energy_100g", "energy-kcal_100g", "fat_100g", "saturated-fat_100g",
    "carbohydrates_100g", "sugars_100g", "fiber_100g", "proteins_100g",
    "salt_100g", "sodium_100g", "fruits-vegetables-nuts_100g",
    "nutriscore_score", "nutriscore_grade", "nova_group",
    "ecoscore_grade", "image_url", "image_nutrition_url",
    "serving_size", "completeness", "last_modified_datetime",
]

df = pd.read_csv(
    "data/raw/openfoodfacts_raw.csv.gz",
    usecols=REQUIRED_COLS,
    low_memory=False,
    sep="\t",   # OFF CSV uses tab delimiter
)
```

#### Step 3 — Deduplication

```python
df = df.sort_values("completeness", ascending=False)
df = df.drop_duplicates(subset=["code"], keep="first")
```

#### Step 4 — Reject Physically Impossible Rows

```python
NUTRI_FIELDS = ["fat_100g", "carbohydrates_100g", "proteins_100g"]
df["macro_sum"] = df[NUTRI_FIELDS].sum(axis=1)
df = df[df["macro_sum"] <= 105]
df = df[df["energy_100g"] <= 4000]
df = df.drop(columns=["macro_sum"])
```

#### Step 5 — Unit Normalization (per-serving → per 100 g)

```python
# Only apply when values look like per-serving (heuristic: energy > 4000 kJ/100g)
# This is a simplified view; full logic is in preprocess_openfoodfacts.py
def normalize_serving(row):
    if pd.notna(row["serving_size"]) and row["energy_100g"] > 4000:
        try:
            serving_g = float(row["serving_size"].replace("g", "").strip())
            factor = 100 / serving_g
            for col in NUTRI_FIELDS:
                row[col] = row[col] * factor
        except Exception:
            pass
    return row

df = df.apply(normalize_serving, axis=1)
```

#### Step 6 — Clip Outliers

```python
CLIP_LIMITS = {
    "energy_100g": (0, 4000),
    "fat_100g": (0, 100),
    "saturated-fat_100g": (0, 80),
    "sugars_100g": (0, 100),
    "fiber_100g": (0, 50),
    "proteins_100g": (0, 100),
    "sodium_100g": (0, 10),
}

for col, (lo, hi) in CLIP_LIMITS.items():
    if col in df.columns:
        df[col] = df[col].clip(lower=lo, upper=hi)
```

#### Step 7 — Category-wise Median Imputation

```python
IMPUTE_COLS = [
    "energy_100g", "fat_100g", "saturated-fat_100g",
    "sugars_100g", "fiber_100g", "proteins_100g", "sodium_100g",
]
group_col = "pnns_groups_2"

medians = df.groupby(group_col)[IMPUTE_COLS].median()

def impute_row(row):
    grp = row[group_col]
    for col in IMPUTE_COLS:
        if pd.isna(row[col]) and grp in medians.index:
            row[col] = medians.loc[grp, col]
    return row

df = df.apply(impute_row, axis=1)
```

#### Step 8 — Drop Rows Still Missing Required Fields

```python
MIN_REQUIRED = ["energy_100g", "fat_100g", "saturated-fat_100g",
                 "sugars_100g", "proteins_100g", "sodium_100g"]
df = df.dropna(subset=MIN_REQUIRED)
```

#### Step 9 — Save Cleaned Dataset

```python
df.to_parquet("data/processed/openfoodfacts_clean.parquet", index=False)
df.to_csv("data/processed/openfoodfacts_clean.csv.gz",
          compression="gzip", index=False)
print(f"Cleaned dataset: {len(df):,} products")
```

---

## 2. Open Food Facts Product API

### 2.1 Overview

| Property          | Value                                              |
|-------------------|----------------------------------------------------|
| **Base URL**      | `https://world.openfoodfacts.org/api/v2`           |
| **Authentication**| None (public API; User-Agent header recommended)   |
| **Rate Limit**    | No hard limit; be respectful (≤ 1 req/sec advised) |
| **Response Format**| JSON                                              |
| **API Docs**      | https://openfoodfacts.github.io/openfoodfacts-server/api/ |
| **Status Page**   | https://status.openfoodfacts.org                   |
| **SDK**           | `openfoodfacts` Python package (official)          |

The Open Food Facts API is used for **real-time barcode lookups** when a user
scans a product that is not in the local cache.

Always include a descriptive `User-Agent` header:

```
User-Agent: NutriScan AI/1.0 - https://github.com/your-org/nutriscan-ai - contact@example.com
```

This is both a courtesy to the OFF team and helps them track usage patterns.

---

### 2.2 Key Endpoints

#### 2.2.1 `GET /product/{barcode}.json` — Look Up Product by Barcode

**Purpose:** Retrieve full product data for a scanned EAN-13, EAN-8, UPC-A, or UPC-E barcode.

**URL:**
```
GET https://world.openfoodfacts.org/api/v2/product/{barcode}.json
```

**Example:**
```
GET https://world.openfoodfacts.org/api/v2/product/3017620422003.json
```

**Query Parameters:**

| Parameter | Type   | Required | Description                                             |
|-----------|--------|----------|---------------------------------------------------------|
| `fields`  | string | No       | Comma-separated list of fields to return (reduces payload)|

**Recommended `fields` value for NutriScan AI:**
```
code,product_name,brands,categories_tags,image_url,image_front_url,
image_nutrition_url,nutriscore_grade,nutriscore_score,nova_group,
ecoscore_grade,nutriments,serving_size,pnns_groups_1,pnns_groups_2
```

**cURL Example:**
```bash
curl -H "User-Agent: NutriScan AI/1.0" \
  "https://world.openfoodfacts.org/api/v2/product/3017620422003.json?fields=code,product_name,nutriments,nutriscore_grade"
```

---

#### 2.2.2 `GET /search` — Search Products

**Purpose:** Search for products by category, name, brand, or nutritional criteria.

**URL:**
```
GET https://world.openfoodfacts.org/api/v2/search
```

**Query Parameters:**

| Parameter          | Type    | Description                                      |
|--------------------|---------|--------------------------------------------------|
| `categories_tags`  | string  | Filter by category tag (e.g. `en:chocolates`)    |
| `brands_tags`      | string  | Filter by brand tag (e.g. `ferrero`)             |
| `nutrigrade`       | string  | Filter by NutriScore grade (a / b / c / d / e)   |
| `fields`           | string  | Comma-separated fields to return                 |
| `page`             | integer | Page number (default: 1)                         |
| `page_size`        | integer | Results per page (max: 100)                      |
| `sort_by`          | string  | `unique_scans_n` for popularity, `created_t` for new |

**Example — Get top 20 chocolate products with NutriScore A:**
```bash
curl -H "User-Agent: NutriScan AI/1.0" \
  "https://world.openfoodfacts.org/api/v2/search?categories_tags=en:chocolates&nutrigrade=a&fields=code,product_name,nutriscore_grade,nutriments&page_size=20"
```

---

### 2.3 Response Structure

A successful barcode lookup response has the following JSON structure:

```json
{
  "status": 1,
  "code": "3017620422003",
  "product": {
    "code": "3017620422003",
    "product_name": "Nutella",
    "product_name_en": "Nutella",
    "brands": "Ferrero",
    "categories_tags": ["en:spreads", "en:hazelnut-spreads", "en:chocolate-spreads"],
    "pnns_groups_1": "Sugary snacks",
    "pnns_groups_2": "Chocolate products",
    "image_url": "https://images.openfoodfacts.org/images/products/301/762/042/2003/front.jpg",
    "image_front_url": "https://images.openfoodfacts.org/images/products/301/762/042/2003/front_en.jpg",
    "image_nutrition_url": "https://images.openfoodfacts.org/images/products/301/762/042/2003/nutrition_en.jpg",
    "nutriscore_grade": "e",
    "nutriscore_score": 26,
    "nova_group": 4,
    "ecoscore_grade": "b",
    "serving_size": "15g",
    "nutriments": {
      "energy_100g": 2255,
      "energy-kcal_100g": 539,
      "fat_100g": 30.9,
      "saturated-fat_100g": 10.6,
      "carbohydrates_100g": 57.5,
      "sugars_100g": 56.3,
      "fiber_100g": 3.4,
      "proteins_100g": 6.3,
      "salt_100g": 0.107,
      "sodium_100g": 0.0428,
      "fruits-vegetables-nuts_100g": 13.0
    }
  },
  "status_verbose": "product found"
}
```

**When product is not found:**
```json
{
  "status": 0,
  "code": "0000000000000",
  "status_verbose": "product not found"
}
```

---

### 2.4 Integration Notes

#### 2.4.1 HTTP Client Configuration

```python
# backend/services/openfoodfacts_service.py
import httpx
import os

OFF_BASE_URL = "https://world.openfoodfacts.org/api/v2"
OFF_USER_AGENT = os.getenv(
    "OPENFOODFACTS_USER_AGENT",
    "NutriScan AI/1.0 - https://github.com/your-org/nutriscan-ai"
)

async def lookup_barcode(barcode: str) -> dict | None:
    """Look up a product by barcode. Returns product dict or None if not found."""
    url = f"{OFF_BASE_URL}/product/{barcode}.json"
    params = {"fields": "code,product_name,brands,categories_tags,image_url,"
                        "image_nutrition_url,nutriments,nutriscore_grade,"
                        "nutriscore_score,nova_group,ecoscore_grade,"
                        "serving_size,pnns_groups_1,pnns_groups_2"}
    headers = {"User-Agent": OFF_USER_AGENT}

    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.get(url, params=params, headers=headers)
        resp.raise_for_status()
        data = resp.json()

    if data.get("status") == 0:
        return None   # Product not found

    return data.get("product")
```

#### 2.4.2 Redis Caching

All OFF API responses must be cached in Redis with a 24-hour TTL to minimize
outbound requests and handle OFF downtime gracefully.

```python
import redis.asyncio as redis
import json

REDIS_TTL_SECONDS = 86400  # 24 hours

async def get_product_cached(barcode: str, redis_client: redis.Redis) -> dict | None:
    cache_key = f"off:product:{barcode}"

    # 1. Try Redis cache
    cached = await redis_client.get(cache_key)
    if cached:
        return json.loads(cached)

    # 2. Call OFF API
    product = await lookup_barcode(barcode)

    # 3. Cache result (even None → cache as "not_found" to avoid repeated lookups)
    payload = json.dumps(product) if product else json.dumps({"__not_found": True})
    await redis_client.setex(cache_key, REDIS_TTL_SECONDS, payload)

    if product and product.get("__not_found"):
        return None
    return product
```

#### 2.4.3 Error Handling Matrix

| HTTP Status / Condition      | Handling Strategy                                        |
|------------------------------|----------------------------------------------------------|
| `200` with `status=1`        | Return product data                                      |
| `200` with `status=0`        | Return 404 to client with "Product not found" message    |
| `404`                        | Same as `status=0`                                       |
| `429` (rate-limited)         | Exponential back-off (1s, 2s, 4s), max 3 retries        |
| `500 / 503`                  | Return cached data if available, else show error banner  |
| Connection timeout (> 10s)   | Return cached data if available, else show offline mode  |

---

## 3. Nutritionix API (Optional Supplementary)

### 3.1 Overview

| Property         | Value                                              |
|------------------|----------------------------------------------------|
| **Website**      | https://www.nutritionix.com/business/api           |
| **Auth**         | `x-app-id` and `x-app-key` headers                |
| **Base URL**     | `https://trackapi.nutritionix.com/v2`              |
| **Purpose**      | Supplementary nutrition data, branded food search, natural-language nutrition parsing |
| **Free Tier**    | 500 requests/day (developer plan)                  |
| **Docs**         | https://docs.nutritionix.com                       |

The Nutritionix API is **optional** and activated only when `USE_NUTRITIONIX=true`
is set in the environment. It supplements Open Food Facts in two scenarios:
1. Products not found in OFF (especially US-market branded goods).
2. Natural-language nutrition parsing (e.g., "2 cups of cooked rice").

---

### 3.2 Key Endpoints

#### 3.2.1 `GET /search/instant` — Instant Food Search

**URL:**
```
GET https://trackapi.nutritionix.com/v2/search/instant?query={food}
```

**Headers:**
```
x-app-id: {NUTRITIONIX_APP_ID}
x-app-key: {NUTRITIONIX_API_KEY}
x-remote-user-id: 0
```

**Example:**
```bash
curl -H "x-app-id: $NUTRITIONIX_APP_ID" \
     -H "x-app-key: $NUTRITIONIX_API_KEY" \
     -H "x-remote-user-id: 0" \
     "https://trackapi.nutritionix.com/v2/search/instant?query=chocolate+chip+cookies"
```

**Response fields used:**
- `branded[].food_name` — product name
- `branded[].brand_name` — brand
- `branded[].nf_calories` — calories (kcal per serving)
- `branded[].serving_qty`, `branded[].serving_unit` — serving info
- `branded[].nix_item_id` — ID for detailed lookup

---

#### 3.2.2 `POST /natural/nutrients` — Natural Language Nutrition

**URL:**
```
POST https://trackapi.nutritionix.com/v2/natural/nutrients
```

**Body:**
```json
{ "query": "1 cup of oatmeal with 2 tablespoons of honey" }
```

**Use case:** When a user types a meal description rather than scanning a barcode.
NutriScan AI parses the description through this endpoint to get structured nutrition data.

**Response fields used:**
- `foods[].food_name`
- `foods[].nf_calories`
- `foods[].nf_total_fat`, `nf_saturated_fat`
- `foods[].nf_total_carbohydrate`, `nf_sugars`
- `foods[].nf_dietary_fiber`
- `foods[].nf_protein`
- `foods[].nf_sodium`

---

### 3.3 Integration Notes

- Always check OFF first; fall back to Nutritionix only if OFF returns no result.
- Map Nutritionix's per-serving values to per-100g before computing NutriScore.
- Nutritionix data is **not** open-licensed; do not store it in the product database.
- Display Nutritionix attribution: *"Nutrition data provided by Nutritionix"*.

---

## 4. Google Vision API (Optional OCR)

### 4.1 Overview

| Property         | Value                                                   |
|------------------|---------------------------------------------------------|
| **Website**      | https://cloud.google.com/vision                         |
| **Auth**         | Google Cloud Service Account (JSON key file) or API key |
| **Base URL**     | `https://vision.googleapis.com/v1`                      |
| **Purpose**      | OCR for food label images when Tesseract is insufficient |
| **Pricing**      | First 1,000 units/month free; $1.50 per 1,000 after     |
| **Docs**         | https://cloud.google.com/vision/docs                    |

Google Vision API is **optional** (`USE_GOOGLE_VISION=true`) and provides higher
accuracy OCR than Tesseract, especially for curved labels, stylized fonts, and
low-contrast images.

---

### 4.2 Key Endpoints

#### 4.2.1 `POST /images:annotate` — Annotate Image

**URL:**
```
POST https://vision.googleapis.com/v1/images:annotate?key={GOOGLE_VISION_API_KEY}
```

**Request Body (TEXT_DETECTION):**
```json
{
  "requests": [
    {
      "image": {
        "content": "{base64_encoded_image}"
      },
      "features": [
        {
          "type": "TEXT_DETECTION",
          "maxResults": 1
        }
      ],
      "imageContext": {
        "languageHints": ["en"]
      }
    }
  ]
}
```

**Response fields used:**
- `responses[0].textAnnotations[0].description` — full text block (raw OCR output)
- `responses[0].textAnnotations[].boundingPoly` — bounding boxes (for region detection)
- `responses[0].fullTextAnnotation.text` — alternative full-text field

**Python Example:**
```python
import base64, httpx, os

VISION_API_KEY = os.getenv("GOOGLE_VISION_API_KEY")

async def ocr_image_google(image_bytes: bytes) -> str:
    b64 = base64.b64encode(image_bytes).decode("utf-8")
    payload = {
        "requests": [{
            "image": {"content": b64},
            "features": [{"type": "TEXT_DETECTION", "maxResults": 1}],
            "imageContext": {"languageHints": ["en"]},
        }]
    }
    url = f"https://vision.googleapis.com/v1/images:annotate?key={VISION_API_KEY}"
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.post(url, json=payload)
        resp.raise_for_status()
    annotations = resp.json()["responses"][0].get("textAnnotations", [])
    return annotations[0]["description"] if annotations else ""
```

---

### 4.3 OCR Decision Logic

```
User uploads nutrition label image
        │
        ▼
  USE_GOOGLE_VISION == true?
     ├── Yes → Call Google Vision API → parse text
     └── No  → Call Tesseract OCR (see §5) → parse text
        │
        ▼
  Post-process extracted text with nutrition regex parser
        │
        ▼
  Return structured nutriment dict
```

---

## 5. Tesseract OCR (Primary OCR)

### 5.1 Overview

| Property          | Value                                           |
|-------------------|-------------------------------------------------|
| **Library**       | `pytesseract` (Python wrapper for Tesseract)    |
| **Engine**        | Tesseract OCR v5+                               |
| **License**       | Apache 2.0 (free, open-source)                  |
| **Purpose**       | Extract text from uploaded nutrition label images|
| **Installation**  | System package + Python wrapper                  |
| **Docs**          | https://github.com/madmaze/pytesseract           |

Tesseract is the **default** OCR engine. It runs entirely locally (no API calls,
no cost, no data leaving the server), making it suitable for privacy-sensitive
deployments.

---

### 5.2 System Installation

```bash
# Ubuntu / Debian
sudo apt-get install -y tesseract-ocr tesseract-ocr-eng

# macOS
brew install tesseract

# Windows
# Download installer from: https://github.com/UB-Mannheim/tesseract/wiki
# Add Tesseract install dir to PATH

# Python wrapper
pip install pytesseract pillow opencv-python-headless
```

---

### 5.3 Image Preprocessing Pipeline

Raw images from users are often low-quality. Preprocessing significantly improves
OCR accuracy:

```python
import cv2
import numpy as np
from PIL import Image
import pytesseract

def preprocess_for_ocr(image_bytes: bytes) -> np.ndarray:
    """Convert raw image bytes to a preprocessed grayscale array for Tesseract."""
    # Decode image
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    # 1. Convert to grayscale
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # 2. Upscale small images (Tesseract works best at ~300 DPI)
    h, w = gray.shape
    if h < 600 or w < 600:
        scale = max(600 / h, 600 / w)
        gray = cv2.resize(gray, None, fx=scale, fy=scale,
                          interpolation=cv2.INTER_CUBIC)

    # 3. Denoise
    gray = cv2.fastNlMeansDenoising(gray, h=10)

    # 4. Adaptive threshold (handles uneven lighting)
    thresh = cv2.adaptiveThreshold(
        gray, 255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY, 11, 2
    )

    return thresh


def extract_text_from_label(image_bytes: bytes) -> str:
    """Run full OCR pipeline on a nutrition label image."""
    preprocessed = preprocess_for_ocr(image_bytes)
    pil_img = Image.fromarray(preprocessed)

    # PSM 6: Assume a single uniform block of text
    custom_config = r"--oem 3 --psm 6"
    text = pytesseract.image_to_string(pil_img, config=custom_config, lang="eng")

    return text
```

---

### 5.4 Nutrition Value Extraction (Regex Parser)

After getting raw OCR text, a regex parser extracts structured nutritional values:

```python
import re

NUTRITION_PATTERNS = {
    "energy_kcal":       r"energy[:\s]+(\d+\.?\d*)\s*kcal",
    "energy_kj":         r"energy[:\s]+(\d+\.?\d*)\s*kj",
    "fat":               r"(?:total\s+)?fat[:\s]+(\d+\.?\d*)\s*g",
    "saturated_fat":     r"(?:saturated|sat\.?\s*fat)[:\s]+(\d+\.?\d*)\s*g",
    "carbohydrates":     r"(?:total\s+)?carbohydrate[s]?[:\s]+(\d+\.?\d*)\s*g",
    "sugars":            r"(?:of\s+which\s+)?sugar[s]?[:\s]+(\d+\.?\d*)\s*g",
    "fiber":             r"(?:dietary\s+)?fi[b]?[e]?r[:\s]+(\d+\.?\d*)\s*g",
    "protein":           r"protein[s]?[:\s]+(\d+\.?\d*)\s*g",
    "salt":              r"salt[:\s]+(\d+\.?\d*)\s*g",
    "sodium":            r"sodium[:\s]+(\d+\.?\d*)\s*(?:g|mg)",
}

def parse_nutrition_from_text(text: str) -> dict:
    text_lower = text.lower()
    result = {}
    for field, pattern in NUTRITION_PATTERNS.items():
        match = re.search(pattern, text_lower)
        if match:
            value = float(match.group(1))
            # Convert sodium from mg to g if needed
            if field == "sodium" and "mg" in text_lower[match.start():match.end()+3]:
                value = value / 1000
            result[field] = value
    return result
```

---

## 6. ZXing – Frontend Barcode / QR Library

### 6.1 Overview

| Property          | Value                                                      |
|-------------------|------------------------------------------------------------|
| **Library**       | `@zxing/browser`, `@zxing/library`                         |
| **Language**      | TypeScript / JavaScript                                     |
| **License**       | Apache 2.0                                                  |
| **Purpose**       | Real-time barcode and QR code scanning from camera or image |
| **npm**           | https://www.npmjs.com/package/@zxing/browser                |
| **GitHub**        | https://github.com/zxing-js/library                        |
| **Formats**       | EAN-13, EAN-8, UPC-A, UPC-E, QR Code, Data Matrix, Code 128, Code 39, ITF, Aztec |

ZXing (Zebra Crossing) is the standard open-source barcode library ported from
Java to TypeScript. NutriScan AI uses it in the React/Next.js frontend to allow
users to scan product barcodes directly from their device camera.

---

### 6.2 Installation

```bash
npm install @zxing/browser @zxing/library
# or
yarn add @zxing/browser @zxing/library
```

---

### 6.3 Supported Barcode Formats

| Format         | Used For                       | Example             |
|----------------|--------------------------------|---------------------|
| `EAN_13`       | Most global grocery products   | `3017620422003`     |
| `EAN_8`        | Small packaging products       | `12345678`          |
| `UPC_A`        | US/Canada grocery products     | `012345678901`      |
| `UPC_E`        | Compressed UPC for small packs | `01234565`          |
| `QR_CODE`      | Restaurant menus, digital links| `https://...`       |
| `CODE_128`     | Logistics, some food products  | Variable length     |
| `CODE_39`      | Industrial, some supplements   | `ABC-1234`          |
| `DATA_MATRIX`  | Small items, pharmaceuticals   | 2D matrix           |

---

### 6.4 Implementation Notes

#### 6.4.1 Basic Camera Scanner Component (React)

```tsx
// frontend/components/BarcodeScanner.tsx
import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader, NotFoundException } from "@zxing/browser";

interface BarcodeScannerProps {
  onResult: (barcode: string) => void;
  onError?: (error: Error) => void;
}

export function BarcodeScanner({ onResult, onError }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);
  const [status, setStatus] = useState<"idle" | "scanning" | "error">("idle");

  useEffect(() => {
    const reader = new BrowserMultiFormatReader();
    readerRef.current = reader;

    // Request camera access and start scanning
    reader
      .decodeFromVideoDevice(null, videoRef.current!, (result, err) => {
        if (result) {
          onResult(result.getText());
          reader.reset(); // stop after first successful scan
        }
        if (err && !(err instanceof NotFoundException)) {
          setStatus("error");
          onError?.(err as Error);
        }
      })
      .then(() => setStatus("scanning"))
      .catch((err) => {
        setStatus("error");
        onError?.(err);
      });

    return () => {
      reader.reset(); // cleanup camera on unmount
    };
  }, [onResult, onError]);

  return (
    <div className="barcode-scanner">
      {status === "error" && (
        <p className="error-message">
          Camera unavailable. Please grant camera permission or use image upload.
        </p>
      )}
      <video ref={videoRef} className="scanner-video" />
    </div>
  );
}
```

#### 6.4.2 Static Image Barcode Decode

```tsx
import { BrowserMultiFormatReader } from "@zxing/browser";

async function decodeBarcodeFromFile(file: File): Promise<string | null> {
  const reader = new BrowserMultiFormatReader();
  const url = URL.createObjectURL(file);
  try {
    const result = await reader.decodeFromImageUrl(url);
    return result.getText();
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
```

---

### 6.5 Error Handling

| Error Condition               | Handling Strategy                                              |
|-------------------------------|----------------------------------------------------------------|
| `NotAllowedError` (permission)| Show "Grant camera permission" banner; fallback to image upload|
| `NotFoundError` (no camera)   | Automatically fall back to image upload mode                   |
| `NotReadableError` (in use)   | Show "Camera in use by another app" message                    |
| `NotFoundException` (no code) | Suppress silently; reader continues scanning                   |
| HTTPS required                | Redirect to HTTPS; show warning in dev mode                    |
| Scan timeout (> 15s)          | Auto-stop, suggest image upload or manual entry                |

> **Important:** `MediaDevices.getUserMedia` requires HTTPS in production.
> Camera scanning **will not work** on plain HTTP origins (except `localhost`).
> Ensure your deployment has a valid TLS certificate.

---

## 7. Data Attribution Requirements

Proper attribution is both a legal requirement (for ODbL) and an ethical
commitment to open-data contributors.

### 7.1 Open Food Facts Attribution

**Required by:** Open Database License (ODbL) v1.0

The ODbL requires that any public use of Open Food Facts data display the following:

- Text: **"Data from Open Food Facts"**
- Hyperlink to: `https://world.openfoodfacts.org`
- Must appear wherever nutritional data sourced from OFF is displayed

**Implementation in NutriScan AI:**

```tsx
// frontend/components/ProductCard.tsx
export function DataAttributionBadge({ source }: { source: "openfoodfacts" | "nutritionix" }) {
  if (source === "openfoodfacts") {
    return (
      <p className="attribution">
        Data from{" "}
        <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener noreferrer">
          Open Food Facts
        </a>{" "}
        — available under the{" "}
        <a href="https://opendatacommons.org/licenses/odbl/" target="_blank" rel="noopener noreferrer">
          Open Database License
        </a>
      </p>
    );
  }
  if (source === "nutritionix") {
    return (
      <p className="attribution">
        Nutrition data provided by{" "}
        <a href="https://www.nutritionix.com" target="_blank" rel="noopener noreferrer">
          Nutritionix
        </a>
      </p>
    );
  }
  return null;
}
```

### 7.2 Nutritionix Attribution

**Required by:** Nutritionix Terms of Service

Display *"Nutrition data provided by Nutritionix"* with a link to `https://www.nutritionix.com`
wherever Nutritionix-sourced data is shown.

### 7.3 Google Vision Attribution

**Required by:** Google APIs Terms of Service

Standard Google branding is required when using the Vision API in a consumer-facing
product. Refer to [Google's Brand Guidelines](https://about.google/brand-resource-center/).
In practice: display *"Powered by Google Cloud Vision"* in settings or the about page.

### 7.4 ZXing Attribution

ZXing is Apache 2.0 licensed — attribution is appreciated but not legally required
for use in a product. Including it in the open-source `NOTICES` file is best practice.

---

## 8. Environment Variables for API Keys

All sensitive credentials and feature flags are managed via environment variables.
Never hardcode API keys in source code.

### 8.1 Complete Environment Variable Reference

| Variable                  | Required | Type    | Default       | Description                                           |
|---------------------------|----------|---------|---------------|-------------------------------------------------------|
| `OPENFOODFACTS_USER_AGENT`| Yes      | string  | (see below)   | User-Agent header for all OFF API calls               |
| `USE_NUTRITIONIX`         | No       | boolean | `false`       | Enable Nutritionix API fallback                       |
| `NUTRITIONIX_APP_ID`      | No*      | string  | —             | Nutritionix Application ID (*required if USE_NUTRITIONIX=true) |
| `NUTRITIONIX_API_KEY`     | No*      | string  | —             | Nutritionix API key (*required if USE_NUTRITIONIX=true)|
| `USE_GOOGLE_VISION`       | No       | boolean | `false`       | Use Google Vision for OCR (overrides Tesseract)       |
| `GOOGLE_VISION_API_KEY`   | No*      | string  | —             | Google Vision API key (*required if USE_GOOGLE_VISION=true)|
| `GOOGLE_APPLICATION_CREDENTIALS` | No* | string | —            | Path to GCP service account JSON (alternative to API key) |
| `REDIS_URL`               | Yes      | string  | `redis://localhost:6379` | Redis connection URL for API response cache  |
| `REDIS_CACHE_TTL`         | No       | integer | `86400`       | Cache TTL in seconds (default: 24 hours)              |
| `TESSERACT_CMD`           | No       | string  | `tesseract`   | Full path to tesseract binary (Windows / custom installs) |

### 8.2 Example `.env` File

```dotenv
# ─── Open Food Facts ─────────────────────────────────────────────────────────
OPENFOODFACTS_USER_AGENT="NutriScan AI/1.0 - https://github.com/your-org/nutriscan-ai - admin@example.com"

# ─── Redis Cache ──────────────────────────────────────────────────────────────
REDIS_URL=redis://localhost:6379
REDIS_CACHE_TTL=86400

# ─── Nutritionix (Optional) ──────────────────────────────────────────────────
USE_NUTRITIONIX=false
NUTRITIONIX_APP_ID=
NUTRITIONIX_API_KEY=

# ─── Google Vision OCR (Optional) ────────────────────────────────────────────
USE_GOOGLE_VISION=false
GOOGLE_VISION_API_KEY=
# GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json

# ─── Tesseract OCR (Primary) ─────────────────────────────────────────────────
# TESSERACT_CMD=C:\Program Files\Tesseract-OCR\tesseract.exe   # Windows example
```

### 8.3 Loading Environment Variables

```python
# backend/config.py
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    openfoodfacts_user_agent: str = (
        "NutriScan AI/1.0 - https://github.com/your-org/nutriscan-ai"
    )
    redis_url: str = "redis://localhost:6379"
    redis_cache_ttl: int = 86400

    use_nutritionix: bool = False
    nutritionix_app_id: str = ""
    nutritionix_api_key: str = ""

    use_google_vision: bool = False
    google_vision_api_key: str = ""
    google_application_credentials: str = ""

    tesseract_cmd: str = "tesseract"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

settings = Settings()
```

---

## 9. Caching and Rate-Limit Strategy

### 9.1 Cache Architecture

```
User Request (barcode scan)
        │
        ▼
  ┌─────────────────┐
  │  Redis Cache     │  ← Primary cache (24h TTL)
  │  (off:product:*) │
  └────────┬────────┘
           │ Cache miss
           ▼
  ┌─────────────────┐
  │  Local Parquet  │  ← Pre-downloaded OFF dataset
  │  (SQLite index) │    (barcode → row lookup)
  └────────┬────────┘
           │ Not in local DB
           ▼
  ┌─────────────────┐
  │  OFF Live API   │  ← Outbound API call
  │  (rate limited) │
  └─────────────────┘
```

### 9.2 Redis Key Naming Convention

| Key Pattern              | Contents                          | TTL       |
|--------------------------|-----------------------------------|-----------|
| `off:product:{barcode}`  | Full product JSON from OFF API    | 24 hours  |
| `off:search:{hash}`      | Search result page from OFF       | 1 hour    |
| `nix:search:{hash}`      | Nutritionix search result         | 6 hours   |
| `ocr:image:{sha256}`     | Parsed nutrition dict from OCR    | 7 days    |

### 9.3 Respecting Rate Limits

Since OFF has no hard rate limit but asks for respectful use:

```python
import asyncio

_last_request_time = 0.0
_min_interval = 1.0  # seconds between requests

async def rate_limited_get(url: str, **kwargs) -> dict:
    global _last_request_time
    now = asyncio.get_event_loop().time()
    wait = _min_interval - (now - _last_request_time)
    if wait > 0:
        await asyncio.sleep(wait)
    _last_request_time = asyncio.get_event_loop().time()
    # ... make request
```

---

## 10. Data Flow Architecture

The diagram below shows how data moves from source to the user's screen:

```
┌──────────────────────────────────────────────────────────────────────┐
│                        DATA SOURCES                                  │
│                                                                      │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────────┐    │
│  │ Open Food Facts  │  │   Nutritionix   │  │  Google Vision / │    │
│  │   CSV / API      │  │      API        │  │   Tesseract OCR  │    │
│  └────────┬─────────┘  └────────┬────────┘  └────────┬─────────┘   │
└───────────┼──────────────────────┼────────────────────┼─────────────┘
            │                      │                    │
            ▼                      ▼                    ▼
┌──────────────────────────────────────────────────────────────────────┐
│                        BACKEND (FastAPI)                             │
│                                                                      │
│  ┌─────────────┐    ┌────────────────┐    ┌──────────────────────┐  │
│  │  Preprocess │    │  Redis Cache   │    │  Regex / NLP         │  │
│  │  Pipeline   │    │  (24h TTL)     │    │  Nutrition Parser    │  │
│  └──────┬──────┘    └────────┬───────┘    └──────────┬───────────┘  │
│         │                    │                        │              │
│         └──────────┬─────────┘                        │              │
│                    ▼                                  │              │
│         ┌──────────────────────┐                      │              │
│         │  NutriScore Model    │◄─────────────────────┘              │
│         │  (scikit-learn /     │                                     │
│         │   custom rules)      │                                     │
│         └──────────┬───────────┘                                     │
└────────────────────┼────────────────────────────────────────────────┘
                     │
                     ▼  REST API / WebSocket
┌──────────────────────────────────────────────────────────────────────┐
│                       FRONTEND (Next.js)                             │
│                                                                      │
│  ┌─────────────┐    ┌────────────────┐    ┌──────────────────────┐  │
│  │  ZXing      │    │  Product Card  │    │  Nutrition Chart     │  │
│  │  Scanner    │    │  + Attribution │    │  + Score Badge       │  │
│  └─────────────┘    └────────────────┘    └──────────────────────┘  │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 11. Offline Fallback Strategy

NutriScan AI is designed to work in low-connectivity environments using a
pre-indexed local copy of the Open Food Facts dataset.

### 11.1 SQLite Barcode Index

At startup, build a lightweight SQLite index from the cleaned Parquet file:

```python
import sqlite3
import pandas as pd

def build_barcode_index(parquet_path: str, db_path: str):
    df = pd.read_parquet(parquet_path, columns=[
        "code", "product_name", "brands", "nutriscore_grade",
        "nova_group", "energy_100g", "fat_100g", "saturated-fat_100g",
        "sugars_100g", "fiber_100g", "proteins_100g", "sodium_100g",
        "image_url", "pnns_groups_1",
    ])
    conn = sqlite3.connect(db_path)
    df.to_sql("products", conn, if_exists="replace", index=False)
    conn.execute("CREATE INDEX IF NOT EXISTS idx_code ON products(code)")
    conn.commit()
    conn.close()
    print(f"Index built: {len(df):,} products at {db_path}")
```

### 11.2 Fallback Lookup Order

1. **Redis cache** — instant, in-memory, 24h TTL
2. **SQLite local index** — fast disk lookup, pre-processed OFF data
3. **OFF Live API** — requires internet; skip if offline
4. **Nutritionix API** — optional; skip if offline or not configured
5. **Return partial data** — show what we have; prompt user to scan label for OCR

---

## 12. Data Privacy and Compliance

### 12.1 Personal Data Handling

NutriScan AI does **not** collect or store personal food scan history by default.
Scan events are:
- Processed in memory and returned to the client immediately.
- Not logged to persistent storage unless the user explicitly opts in to history.

### 12.2 GDPR / CCPA Considerations

| Data Type              | Stored? | Retention       | User Control                      |
|------------------------|---------|-----------------|-----------------------------------|
| Scanned barcodes       | No      | Session only    | N/A                               |
| Uploaded label images  | No      | Deleted after OCR | N/A                             |
| Product cache (Redis)  | Yes     | 24h TTL         | No PII; product-level only        |
| User scan history (opt-in) | Yes | Until deleted   | Delete account / export data      |

### 12.3 Third-Party Data Transmission

| Service         | Data Sent                      | When                           |
|-----------------|--------------------------------|--------------------------------|
| Open Food Facts | Barcode (in URL)               | On cache miss                  |
| Nutritionix     | Barcode or food query string   | When enabled + OFF miss        |
| Google Vision   | Image (base64 encoded)         | When enabled + user uploads    |
| Tesseract       | Image (local only)             | Always (no network call)       |

> **Note:** When using Google Vision, the uploaded label image is transmitted
> to Google's servers. Inform users of this in your privacy policy.

---

*This document is part of the NutriScan AI technical documentation.*  
*For the data model specification, see [`DATA_MODEL.md`](./DATA_MODEL.md).*  
*For the NutriScore calculation algorithm, see [`NUTRISCORE_ALGORITHM.md`](./NUTRISCORE_ALGORITHM.md).*  
*For the full API reference, see [`API_REFERENCE.md`](./API_REFERENCE.md).*
