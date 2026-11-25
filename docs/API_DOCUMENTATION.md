# NutriScan AI — REST API Documentation

> **Version:** v1.0.0  
> **Last Updated:** 2026-11-21  
> **Base URL:** `https://<your-domain>/api/v1`  
> **Format:** JSON (unless otherwise noted)

---

## Table of Contents

1. [Overview](#1-overview)
2. [Authentication & Security](#2-authentication--security)
3. [Standard Response Format](#3-standard-response-format)
4. [HTTP Status Codes](#4-http-status-codes)
5. [Error Codes Reference](#5-error-codes-reference)
6. [Rate Limiting](#6-rate-limiting)
7. [Authentication Endpoints](#7-authentication-endpoints-apiv1auth)
8. [User Endpoints](#8-user-endpoints-apiv1users)
9. [Product Endpoints](#9-product-endpoints-apiv1products)
10. [Scanner Endpoints](#10-scanner-endpoints-apiv1scanner)
11. [Nutrition Endpoints](#11-nutrition-endpoints-apiv1nutrition)
12. [Ingredient Endpoints](#12-ingredient-endpoints-apiv1ingredients)
13. [Classification Endpoints](#13-classification-endpoints-apiv1classification)
14. [Comparison Endpoints](#14-comparison-endpoints-apiv1comparison)
15. [Recommendation Endpoints](#15-recommendation-endpoints-apiv1recommendations)
16. [Assistant Endpoints](#16-assistant-endpoints-apiv1assistant)
17. [Dashboard Endpoints](#17-dashboard-endpoints-apiv1dashboard)
18. [History Endpoints](#18-history-endpoints-apiv1history)
19. [Saved Products Endpoints](#19-saved-products-endpoints-apiv1saved)
20. [Experiments Endpoints](#20-experiments-endpoints-apiv1experiments)
21. [Admin Endpoints](#21-admin-endpoints-apiv1admin)
22. [Data Models](#22-data-models)
23. [Pagination](#23-pagination)
24. [Changelog](#24-changelog)

---

## 1. Overview

NutriScan AI is a RESTful API that powers nutritional analysis of food products. It combines barcode scanning, OCR-based nutrition extraction, ML-based classification, an expert rules engine, and an AI assistant into a single unified platform.

### Key Capabilities

| Capability | Description |
|---|---|
| **Product Lookup** | Barcode and QR scan with Open Food Facts fallback |
| **OCR Extraction** | Extract nutrition facts from product label images |
| **ML Classification** | Predict NutriScore / health grade with SHAP explainability |
| **Expert Rules** | Triggered rule-based observations on nutrition data |
| **AI Assistant** | Conversational assistant for nutrition queries |
| **Comparison** | Side-by-side nutritional comparison of multiple products |
| **Recommendations** | Suggest healthier or nutritionally similar alternatives |
| **Admin Dashboard** | KPIs, user management, model management |

### Versioning

All endpoints are prefixed with `/api/v1`. Breaking changes will introduce a new version prefix (e.g., `/api/v2`). Non-breaking additions (new fields, new optional parameters) may be introduced within the same version.

---

## 2. Authentication & Security

### Authentication Scheme

NutriScan AI uses a **dual-token** authentication model:

| Token | Type | Location | Lifetime |
|---|---|---|---|
| **Access Token** | JWT (Bearer) | `Authorization` header | 15 minutes |
| **Refresh Token** | Opaque | `HttpOnly` cookie named `refresh_token` | 7 days |

### Sending the Access Token

Include the access token as a Bearer token in every protected request:

```
Authorization: Bearer <access_token>
```

### Refresh Flow

When the access token expires, the client should call `POST /api/v1/auth/refresh`. The server reads the `refresh_token` cookie automatically — no request body is required. A new access token is returned in the response body.

### Cookie Details

| Attribute | Value |
|---|---|
| Name | `refresh_token` |
| HttpOnly | `true` |
| Secure | `true` (HTTPS only) |
| SameSite | `Lax` |
| Path | `/api/v1/auth` |
| MaxAge | 604800 seconds (7 days) |

### Role-Based Access Control

| Role | Description |
|---|---|
| `user` | Standard authenticated user — full access to personal data and product endpoints |
| `admin` | Elevated access — includes all `/api/v1/admin/` endpoints and system analytics |

> **Note:** Attempting to access admin endpoints with a `user` role returns `403 Forbidden`.

---

## 3. Standard Response Format

All API responses follow a consistent envelope format.

### Success Response

```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully."
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "AUTH_001",
    "message": "Invalid credentials.",
    "details": {
      "field": "password",
      "reason": "Password does not match."
    }
  }
}
```

> `details` is optional and present only when additional context is available (e.g., validation errors).

### Paginated Response

```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "total_pages": 8
  }
}
```

---

## 4. HTTP Status Codes

| Code | Meaning | When Used |
|---|---|---|
| `200 OK` | Success | GET, PUT, DELETE operations that succeed |
| `201 Created` | Resource created | POST operations that create a new resource |
| `400 Bad Request` | Malformed request | Missing or invalid request body/parameters |
| `401 Unauthorized` | Missing or invalid token | No `Authorization` header, or token expired |
| `403 Forbidden` | Insufficient permissions | Valid token but wrong role |
| `404 Not Found` | Resource not found | Product, user, session, etc. does not exist |
| `409 Conflict` | Duplicate resource | Email already registered, etc. |
| `422 Unprocessable Entity` | Validation error | Fields present but fail validation rules |
| `429 Too Many Requests` | Rate limit exceeded | See [Rate Limiting](#6-rate-limiting) |
| `500 Internal Server Error` | Server-side error | Unexpected error; a `request_id` is included for debugging |

---

## 5. Error Codes Reference

### Authentication Errors (AUTH_001 – AUTH_010)

| Code | HTTP | Description |
|---|---|---|
| `AUTH_001` | 401 | Invalid email or password |
| `AUTH_002` | 401 | Access token expired |
| `AUTH_003` | 401 | Refresh token expired or invalid |
| `AUTH_004` | 401 | No authorization token provided |
| `AUTH_005` | 403 | Email address not verified |
| `AUTH_006` | 409 | Email address already registered |
| `AUTH_007` | 400 | Invalid email verification token |
| `AUTH_008` | 400 | Invalid or expired password reset token |
| `AUTH_009` | 422 | Password and confirm_password do not match |
| `AUTH_010` | 403 | Account has been deactivated |

### Product Errors (PRODUCT_001 – PRODUCT_010)

| Code | HTTP | Description |
|---|---|---|
| `PRODUCT_001` | 404 | Product not found in DB or Open Food Facts |
| `PRODUCT_002` | 400 | Invalid barcode format |
| `PRODUCT_003` | 409 | Product already exists (duplicate barcode) |
| `PRODUCT_004` | 422 | Missing required product fields |
| `PRODUCT_005` | 400 | Invalid product_id format (must be UUID) |
| `PRODUCT_006` | 503 | Open Food Facts upstream unavailable |
| `PRODUCT_007` | 400 | Search query too short (minimum 2 characters) |
| `PRODUCT_008` | 400 | Invalid category filter value |
| `PRODUCT_009` | 422 | Manual submission exceeds field length limits |
| `PRODUCT_010` | 403 | Product is restricted / not publicly available |

### ML / Classification Errors (ML_001 – ML_010)

| Code | HTTP | Description |
|---|---|---|
| `ML_001` | 404 | No prediction found for this product |
| `ML_002` | 503 | ML model service unavailable |
| `ML_003` | 400 | Insufficient nutrition data to run classification |
| `ML_004` | 404 | Requested model name not found |
| `ML_005` | 400 | Invalid experiment_id |
| `ML_006` | 404 | SHAP explanation not available (run prediction first) |
| `ML_007` | 500 | Prediction pipeline failed unexpectedly |
| `ML_008` | 400 | Model version incompatible with current schema |
| `ML_009` | 404 | Experiment not found |
| `ML_010` | 422 | Cannot compare fewer than 2 experiments |

### Scanner Errors (SCAN_001 – SCAN_005)

| Code | HTTP | Description |
|---|---|---|
| `SCAN_001` | 400 | OCR image file missing or not provided |
| `SCAN_002` | 422 | Unsupported image format (accepted: JPEG, PNG, WEBP) |
| `SCAN_003` | 422 | Image too large (max 10 MB) |
| `SCAN_004` | 400 | QR data could not be parsed to a product identifier |
| `SCAN_005` | 503 | OCR service temporarily unavailable |

### General Errors (GEN_001 – GEN_005)

| Code | HTTP | Description |
|---|---|---|
| `GEN_001` | 500 | Internal server error (include `request_id` when reporting) |
| `GEN_002` | 429 | Rate limit exceeded |
| `GEN_003` | 400 | Invalid UUID in path parameter |
| `GEN_004` | 404 | Endpoint not found |
| `GEN_005` | 400 | Request body must be valid JSON |

---

## 6. Rate Limiting

Rate limits are applied per user (authenticated) or per IP (unauthenticated).

| Tier | Limit | Window |
|---|---|---|
| Unauthenticated | 20 requests | 1 minute |
| Authenticated (`user`) | 120 requests | 1 minute |
| Authenticated (`admin`) | 300 requests | 1 minute |
| OCR endpoint (`/scanner/ocr`) | 10 requests | 1 minute |
| AI Assistant (`/assistant/chat`) | 30 requests | 1 minute |

When a limit is exceeded the API returns `429 Too Many Requests` with the following headers:

```
X-RateLimit-Limit: 120
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1700000060
Retry-After: 42
```

---

## 7. Authentication Endpoints (`/api/v1/auth/`)

---

### `POST /api/v1/auth/register`

Register a new user account.

**Authentication:** None required

**Request Body**

```json
{
  "full_name": "Jane Doe",
  "email": "jane@example.com",
  "password": "SecurePass123!",
  "confirm_password": "SecurePass123!",
  "accept_terms": true
}
```

| Field | Type | Required | Constraints |
|---|---|---|---|
| `full_name` | string | ✅ | 2–100 characters |
| `email` | string | ✅ | Valid email format; unique |
| `password` | string | ✅ | Min 8 chars, 1 uppercase, 1 digit, 1 special char |
| `confirm_password` | string | ✅ | Must match `password` |
| `accept_terms` | boolean | ✅ | Must be `true` |

**Response `201 Created`**

```json
{
  "success": true,
  "data": {
    "user_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "email": "jane@example.com"
  },
  "message": "Registration successful. Please verify your email address."
}
```

**Possible Errors:** `AUTH_006`, `AUTH_009`, `422`

---

### `POST /api/v1/auth/login`

Authenticate a user and obtain tokens.

**Authentication:** None required

**Request Body**

```json
{
  "email": "jane@example.com",
  "password": "SecurePass123!"
}
```

**Response `200 OK`**

Sets `HttpOnly` cookie `refresh_token`.

```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "token_type": "Bearer",
    "user": {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "email": "jane@example.com",
      "full_name": "Jane Doe",
      "role": "user"
    }
  },
  "message": "Login successful."
}
```

**Possible Errors:** `AUTH_001`, `AUTH_005`, `AUTH_010`

---

### `POST /api/v1/auth/refresh`

Obtain a new access token using the `refresh_token` cookie.

**Authentication:** `refresh_token` HttpOnly cookie

**Request Body:** None

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "token_type": "Bearer"
  },
  "message": "Token refreshed successfully."
}
```

**Possible Errors:** `AUTH_003`, `AUTH_004`

---

### `POST /api/v1/auth/logout`

Invalidate the current session and clear the refresh token cookie.

**Authentication:** Bearer token

**Request Body:** None

**Response `200 OK`**

```json
{
  "success": true,
  "data": null,
  "message": "Logged out successfully."
}
```

> The server clears the `refresh_token` cookie by setting its `MaxAge` to `0`.

---

### `POST /api/v1/auth/verify-email`

Verify a user's email address using the token sent during registration.

**Authentication:** None required

**Request Body**

```json
{
  "token": "abc123verificationtoken"
}
```

**Response `200 OK`**

```json
{
  "success": true,
  "data": null,
  "message": "Email verified successfully. You may now log in."
}
```

**Possible Errors:** `AUTH_007`

---

### `POST /api/v1/auth/resend-verification`

Re-send the email verification link.

**Authentication:** None required

**Request Body**

```json
{
  "email": "jane@example.com"
}
```

**Response `200 OK`**

```json
{
  "success": true,
  "data": null,
  "message": "If this email is registered and unverified, a new verification link has been sent."
}
```

> For security, the response is identical whether the email exists or not.

---

### `POST /api/v1/auth/forgot-password`

Initiate the password reset flow by sending a reset link to the given email.

**Authentication:** None required

**Request Body**

```json
{
  "email": "jane@example.com"
}
```

**Response `200 OK`**

```json
{
  "success": true,
  "data": null,
  "message": "If this email is registered, a password reset link has been sent."
}
```

---

### `POST /api/v1/auth/reset-password`

Complete the password reset using the token from the reset email.

**Authentication:** None required

**Request Body**

```json
{
  "token": "reset_token_from_email",
  "new_password": "NewSecurePass456!",
  "confirm_password": "NewSecurePass456!"
}
```

**Response `200 OK`**

```json
{
  "success": true,
  "data": null,
  "message": "Password has been reset successfully. You may now log in."
}
```

**Possible Errors:** `AUTH_008`, `AUTH_009`

---

### `GET /api/v1/auth/me`

Return the currently authenticated user's basic information.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "email": "jane@example.com",
    "full_name": "Jane Doe",
    "role": "user",
    "email_verified": true,
    "created_at": "2026-01-15T10:30:00Z"
  }
}
```

**Possible Errors:** `AUTH_002`, `AUTH_004`

---

## 8. User Endpoints (`/api/v1/users/`)

All user endpoints require a valid **Bearer token**.

---

### `GET /api/v1/users/profile`

Retrieve the full profile of the authenticated user.

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "email": "jane@example.com",
    "full_name": "Jane Doe",
    "role": "user",
    "email_verified": true,
    "is_active": true,
    "total_scans": 142,
    "saved_products": 18,
    "created_at": "2026-01-15T10:30:00Z",
    "updated_at": "2026-11-01T08:12:00Z"
  }
}
```

---

### `PUT /api/v1/users/profile`

Update the authenticated user's profile information.

**Request Body**

```json
{
  "full_name": "Jane M. Doe"
}
```

| Field | Type | Required | Constraints |
|---|---|---|---|
| `full_name` | string | ❌ | 2–100 characters |

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "full_name": "Jane M. Doe",
    "updated_at": "2026-11-21T10:00:00Z"
  },
  "message": "Profile updated successfully."
}
```

---

### `PUT /api/v1/users/change-password`

Change the authenticated user's password.

**Request Body**

```json
{
  "current_password": "SecurePass123!",
  "new_password": "NewSecurePass456!",
  "confirm_password": "NewSecurePass456!"
}
```

| Field | Type | Required | Constraints |
|---|---|---|---|
| `current_password` | string | ✅ | Must match current password |
| `new_password` | string | ✅ | Min 8 chars, 1 uppercase, 1 digit, 1 special char |
| `confirm_password` | string | ✅ | Must match `new_password` |

**Response `200 OK`**

```json
{
  "success": true,
  "data": null,
  "message": "Password changed successfully."
}
```

**Possible Errors:** `AUTH_001`, `AUTH_009`

---

### `DELETE /api/v1/users/account`

Permanently delete the authenticated user's account. This action is irreversible.

**Request Body**

```json
{
  "password": "SecurePass123!"
}
```

**Response `200 OK`**

```json
{
  "success": true,
  "data": null,
  "message": "Account deleted. We're sorry to see you go."
}
```

> All associated scans, comparisons, and saved products are permanently removed.

**Possible Errors:** `AUTH_001`

---

## 9. Product Endpoints (`/api/v1/products/`)

---

### `GET /api/v1/products/lookup`

Look up a product by barcode. Checks the internal database first; falls back to Open Food Facts if not found.

**Authentication:** Bearer token

**Query Parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `barcode` | string | ✅ | EAN-8, EAN-13, UPC-A, or UPC-E barcode |

**Example Request**

```
GET /api/v1/products/lookup?barcode=5000112637939
```

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "barcode": "5000112637939",
    "product_name": "Coca-Cola Classic 330ml",
    "brand": "Coca-Cola",
    "category": "Beverages",
    "nutriscore_grade": "E",
    "nova_group": 4,
    "image_url": "https://cdn.nutriscan.ai/products/b2c3d4e5.jpg",
    "source": "database"
  }
}
```

> `source` is either `"database"` (cached) or `"open_food_facts"` (fetched live).

**Possible Errors:** `PRODUCT_001`, `PRODUCT_002`, `PRODUCT_006`

---

### `GET /api/v1/products/{product_id}`

Get core details for a specific product.

**Authentication:** Bearer token

**Path Parameters**

| Parameter | Type | Description |
|---|---|---|
| `product_id` | UUID | Unique product identifier |

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "barcode": "5000112637939",
    "product_name": "Coca-Cola Classic 330ml",
    "brand": "Coca-Cola",
    "category": "Beverages",
    "quantity": "330ml",
    "countries": ["GB", "US"],
    "image_url": "https://cdn.nutriscan.ai/products/b2c3d4e5.jpg",
    "created_at": "2026-01-20T09:00:00Z"
  }
}
```

**Possible Errors:** `PRODUCT_001`, `PRODUCT_005`

---

### `GET /api/v1/products/{product_id}/full`

Get the complete product record including nutrition facts, ingredients, and ML predictions.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "product": { "...": "core product fields" },
    "nutrition": { "...": "nutrition object" },
    "ingredients": [ "..." ],
    "additives": [ "..." ],
    "allergens": [ "..." ],
    "prediction": { "...": "ML classification result" }
  }
}
```

---

### `GET /api/v1/products/search`

Search the product catalogue.

**Authentication:** Bearer token

**Query Parameters**

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `q` | string | ✅ | — | Search query (min 2 characters) |
| `category` | string | ❌ | — | Filter by category name |
| `page` | integer | ❌ | `1` | Page number |
| `limit` | integer | ❌ | `20` | Results per page (max 100) |

**Example Request**

```
GET /api/v1/products/search?q=orange+juice&category=Beverages&page=1&limit=20
```

**Response `200 OK`** (Paginated)

```json
{
  "success": true,
  "data": [
    {
      "product_id": "...",
      "product_name": "Tropicana Orange Juice",
      "brand": "Tropicana",
      "category": "Beverages",
      "nutriscore_grade": "B",
      "image_url": "..."
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 48,
    "total_pages": 3
  }
}
```

**Possible Errors:** `PRODUCT_007`, `PRODUCT_008`

---

### `POST /api/v1/products/manual`

Manually submit a new product with its nutritional data.

**Authentication:** Bearer token

**Request Body**

```json
{
  "product_name": "HomeBrand Oat Biscuits",
  "brand": "HomeBrand",
  "barcode": "1234567890123",
  "category": "Snacks",
  "quantity": "200g",
  "nutrition_per_100g": {
    "energy_kcal": 450,
    "fat_g": 18.0,
    "saturated_fat_g": 6.5,
    "carbohydrates_g": 62.0,
    "sugars_g": 20.0,
    "fiber_g": 4.0,
    "proteins_g": 7.5,
    "salt_g": 0.8,
    "sodium_mg": 320
  },
  "ingredients_text": "Oats (45%), Wheat Flour, Sugar, Vegetable Oil...",
  "image_url": "https://example.com/image.jpg"
}
```

**Response `201 Created`**

```json
{
  "success": true,
  "data": {
    "product_id": "c3d4e5f6-a7b8-9012-cdef-123456789012",
    "message": "Product submitted and queued for verification."
  }
}
```

**Possible Errors:** `PRODUCT_003`, `PRODUCT_009`

---

## 10. Scanner Endpoints (`/api/v1/scanner/`)

---

### `POST /api/v1/scanner/qr`

Parse a raw QR code string, extract a product identifier, and perform a lookup.

**Authentication:** Bearer token

**Request Body**

```json
{
  "qr_data": "https://world.openfoodfacts.org/product/5000112637939"
}
```

**Response `200 OK`**

Same structure as `GET /products/lookup` response.

**Possible Errors:** `SCAN_004`, `PRODUCT_001`

---

### `POST /api/v1/scanner/barcode`

Perform a direct barcode lookup (equivalent to `GET /products/lookup`).

**Authentication:** Bearer token

**Request Body**

```json
{
  "barcode": "5000112637939"
}
```

**Response `200 OK`**

Same structure as `GET /products/lookup` response.

**Possible Errors:** `PRODUCT_001`, `PRODUCT_002`

---

### `POST /api/v1/scanner/ocr`

Extract nutrition facts from an uploaded product label image using OCR.

**Authentication:** Bearer token

**Content-Type:** `multipart/form-data`

**Form Fields**

| Field | Type | Required | Constraints |
|---|---|---|---|
| `image` | file | ✅ | JPEG, PNG, or WEBP; max 10 MB |

**Example cURL**

```bash
curl -X POST https://<domain>/api/v1/scanner/ocr \
  -H "Authorization: Bearer <token>" \
  -F "image=@/path/to/label.jpg"
```

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "ocr_result_id": "d4e5f6a7-b8c9-0123-defa-234567890123",
    "confidence": 0.94,
    "extracted": {
      "energy_kcal": 452,
      "fat_g": 18.2,
      "saturated_fat_g": 6.6,
      "carbohydrates_g": 61.8,
      "sugars_g": 19.9,
      "fiber_g": 3.9,
      "proteins_g": 7.4,
      "salt_g": 0.82,
      "sodium_mg": 328
    },
    "raw_text": "Nutrition Information\nPer 100g\nEnergy 452kcal..."
  }
}
```

**Possible Errors:** `SCAN_001`, `SCAN_002`, `SCAN_003`, `SCAN_005`

---

### `POST /api/v1/scanner/analyze`

Trigger the full analysis pipeline for a product — classification, expert rules, ingredient parsing — in one call.

**Authentication:** Bearer token

**Request Body** (provide one of the following)

```json
{
  "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901"
}
```

or

```json
{
  "barcode": "5000112637939"
}
```

or

```json
{
  "ocr_result": {
    "ocr_result_id": "d4e5f6a7-b8c9-0123-defa-234567890123"
  }
}
```

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "product_name": "Coca-Cola Classic 330ml",
    "nutriscore_grade": "E",
    "nova_group": 4,
    "prediction": { "...": "ML prediction object" },
    "expert_observations": [ "..." ],
    "ingredients_summary": { "...": "..." }
  }
}
```

**Possible Errors:** `PRODUCT_001`, `ML_002`, `ML_003`

---

## 11. Nutrition Endpoints (`/api/v1/nutrition/`)

---

### `GET /api/v1/nutrition/{product_id}`

Get the full nutrition facts table for a product.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "per_100g": {
      "energy_kj": 180,
      "energy_kcal": 43,
      "fat_g": 0.0,
      "saturated_fat_g": 0.0,
      "carbohydrates_g": 10.6,
      "sugars_g": 10.6,
      "fiber_g": 0.0,
      "proteins_g": 0.0,
      "salt_g": 0.0,
      "sodium_mg": 0.0
    },
    "per_serving": {
      "serving_size_g": 330,
      "energy_kcal": 141
    }
  }
}
```

---

### `GET /api/v1/nutrition/{product_id}/analysis`

Get a nutrition analysis enriched with expert system observations.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "nutrition": { "...": "nutrition object" },
    "analysis": {
      "nutriscore_grade": "E",
      "nova_group": 4,
      "positive_points": 0,
      "negative_points": 10,
      "observations": [
        {
          "type": "warning",
          "category": "sugar",
          "message": "Very high sugar content (10.6g per 100ml). Exceeds WHO daily free sugar recommendation in one serving."
        },
        {
          "type": "info",
          "category": "fat",
          "message": "Fat-free product."
        }
      ]
    }
  }
}
```

---

### `GET /api/v1/nutrition/{product_id}/expert-rules`

List all expert system rules that were triggered for this product.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "triggered_rules": [
      {
        "rule_id": "RULE_SUGAR_HIGH",
        "severity": "high",
        "category": "sugar",
        "condition": "sugars_g_per_100 > 10",
        "message": "High sugar content detected.",
        "recommendation": "Limit consumption. Consider water or unsweetened alternatives."
      },
      {
        "rule_id": "RULE_NOVA_4",
        "severity": "high",
        "category": "processing",
        "condition": "nova_group == 4",
        "message": "Ultra-processed food (NOVA Group 4).",
        "recommendation": "Minimize intake of ultra-processed foods."
      }
    ]
  }
}
```

---

### `GET /api/v1/nutrition/daily-reference`

Get the standard daily reference intake values used by the system.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "reference_standard": "EU Regulation 1169/2011",
    "values": {
      "energy_kcal": 2000,
      "fat_g": 70,
      "saturated_fat_g": 20,
      "carbohydrates_g": 260,
      "sugars_g": 90,
      "fiber_g": 25,
      "proteins_g": 50,
      "salt_g": 6,
      "sodium_mg": 2400
    }
  }
}
```

---

## 12. Ingredient Endpoints (`/api/v1/ingredients/`)

---

### `GET /api/v1/ingredients/{product_id}`

Get parsed ingredients for a product.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "ingredients_text": "Carbonated Water, Sugar, Caramel Colour (E150d), Phosphoric Acid (E338)...",
    "parsed_ingredients": [
      { "name": "Carbonated Water", "type": "base", "percent": null },
      { "name": "Sugar", "type": "sweetener", "percent": null },
      { "name": "Caramel Colour", "type": "additive", "ins_number": "E150d" },
      { "name": "Phosphoric Acid", "type": "additive", "ins_number": "E338" }
    ]
  }
}
```

---

### `GET /api/v1/ingredients/{product_id}/additives`

Get identified food additives with safety and regulatory details.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "additives": [
      {
        "ins_number": "E150d",
        "name": "Sulphite Ammonia Caramel",
        "category": "Colour",
        "risk_level": "moderate",
        "notes": "Potential concerns for sensitive individuals; acceptable daily intake established.",
        "restricted_in": []
      },
      {
        "ins_number": "E338",
        "name": "Phosphoric Acid",
        "category": "Acidity Regulator",
        "risk_level": "low",
        "notes": "Generally recognized as safe. High intake may affect calcium absorption.",
        "restricted_in": []
      }
    ]
  }
}
```

---

### `GET /api/v1/ingredients/{product_id}/allergens`

Get detected allergens for a product.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "allergens": [
      { "name": "Gluten", "eu_listed": true, "source": "Wheat Flour" },
      { "name": "Milk", "eu_listed": true, "source": "Skimmed Milk Powder" }
    ],
    "may_contain": ["Nuts", "Soy"],
    "free_from": ["Peanuts", "Eggs"]
  }
}
```

---

### `GET /api/v1/ingredients/additive/{ins_number}`

Get detailed information about a specific food additive by its INS / E-number.

**Authentication:** Bearer token

**Path Parameters**

| Parameter | Type | Description |
|---|---|---|
| `ins_number` | string | INS/E number, e.g. `E150d` or `338` |

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "ins_number": "E338",
    "name": "Phosphoric Acid",
    "synonyms": ["Orthophosphoric Acid"],
    "category": "Acidity Regulator",
    "function": "Controls acidity in soft drinks.",
    "risk_level": "low",
    "adi_mg_per_kg_bw": 70,
    "eu_status": "Approved",
    "usa_status": "GRAS",
    "commonly_found_in": ["Cola drinks", "Processed cheese"],
    "notes": "Excessive intake linked to lower bone density in some studies."
  }
}
```

---

## 13. Classification Endpoints (`/api/v1/classification/`)

---

### `POST /api/v1/classification/predict`

Run ML classification on a product and return NutriScore prediction with SHAP explanation.

**Authentication:** Bearer token

**Request Body**

```json
{
  "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901"
}
```

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "prediction_id": "e5f6a7b8-c9d0-1234-efab-345678901234",
    "predicted_grade": "E",
    "confidence": 0.97,
    "probabilities": {
      "A": 0.00,
      "B": 0.00,
      "C": 0.01,
      "D": 0.02,
      "E": 0.97
    },
    "model_version": "xgboost_v2.3.1",
    "shap_summary": {
      "top_positive_contributors": ["sugars_g"],
      "top_negative_contributors": ["fiber_g", "proteins_g"]
    },
    "predicted_at": "2026-11-21T15:00:00Z"
  }
}
```

**Possible Errors:** `ML_002`, `ML_003`, `PRODUCT_001`

---

### `GET /api/v1/classification/{product_id}/prediction`

Retrieve the most recent stored prediction for a product.

**Authentication:** Bearer token

**Response `200 OK`**

Same structure as `POST /classification/predict` response.

**Possible Errors:** `ML_001`, `PRODUCT_001`

---

### `GET /api/v1/classification/{product_id}/shap`

Get the full SHAP feature importance explanation for a product's prediction.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "prediction_id": "e5f6a7b8-c9d0-1234-efab-345678901234",
    "base_value": 0.2,
    "shap_values": [
      { "feature": "sugars_g", "value": 10.6, "shap": 0.65, "direction": "negative" },
      { "feature": "fiber_g", "value": 0.0, "shap": -0.12, "direction": "positive" },
      { "feature": "proteins_g", "value": 0.0, "shap": -0.08, "direction": "positive" },
      { "feature": "saturated_fat_g", "value": 0.0, "shap": 0.02, "direction": "negative" }
    ],
    "output_value": 0.97
  }
}
```

**Possible Errors:** `ML_006`

---

### `GET /api/v1/classification/models`

List all available ML models with their versions and status.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": [
    {
      "model_name": "xgboost_nutriscore",
      "version": "2.3.1",
      "status": "production",
      "accuracy": 0.934,
      "deployed_at": "2026-10-01T00:00:00Z"
    },
    {
      "model_name": "random_forest_nutriscore",
      "version": "1.4.0",
      "status": "staging",
      "accuracy": 0.912,
      "deployed_at": null
    }
  ]
}
```

---

### `GET /api/v1/classification/models/{model_name}/performance`

Get detailed performance metrics for a named model.

**Authentication:** Bearer token

**Path Parameters**

| Parameter | Type | Description |
|---|---|---|
| `model_name` | string | Model name, e.g. `xgboost_nutriscore` |

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "model_name": "xgboost_nutriscore",
    "version": "2.3.1",
    "metrics": {
      "accuracy": 0.934,
      "precision": 0.931,
      "recall": 0.929,
      "f1_score": 0.930,
      "roc_auc": 0.981,
      "log_loss": 0.189
    },
    "per_class_metrics": {
      "A": { "precision": 0.95, "recall": 0.93, "f1": 0.94, "support": 1200 },
      "B": { "precision": 0.91, "recall": 0.90, "f1": 0.91, "support": 980 },
      "C": { "precision": 0.88, "recall": 0.89, "f1": 0.89, "support": 870 },
      "D": { "precision": 0.90, "recall": 0.92, "f1": 0.91, "support": 1100 },
      "E": { "precision": 0.97, "recall": 0.96, "f1": 0.97, "support": 1500 }
    },
    "evaluated_on": "test_set_v5",
    "evaluation_date": "2026-09-28T00:00:00Z"
  }
}
```

**Possible Errors:** `ML_004`

---

## 14. Comparison Endpoints (`/api/v1/comparison/`)

---

### `POST /api/v1/comparison/`

Compare multiple products side by side.

**Authentication:** Bearer token

**Request Body**

```json
{
  "product_ids": [
    "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "c3d4e5f6-a7b8-9012-cdef-123456789012",
    "d4e5f6a7-b8c9-0123-defa-234567890123"
  ]
}
```

> Minimum 2 products; maximum 5 products per comparison.

**Response `201 Created`**

```json
{
  "success": true,
  "data": {
    "comparison_id": "f6a7b8c9-d0e1-2345-fabc-456789012345",
    "products": [
      {
        "product_id": "b2c3d4e5-...",
        "product_name": "Coca-Cola Classic 330ml",
        "nutriscore_grade": "E",
        "per_100g": { "energy_kcal": 43, "sugars_g": 10.6 }
      }
    ],
    "winner": {
      "product_id": "c3d4e5f6-...",
      "product_name": "Orange Juice (Unsweetened)",
      "reason": "Highest NutriScore grade (B) among compared products."
    },
    "comparison_matrix": { "...": "field-by-field comparison object" },
    "created_at": "2026-11-21T15:05:00Z"
  }
}
```

---

### `GET /api/v1/comparison/{comparison_id}`

Retrieve stored comparison results.

**Authentication:** Bearer token

**Response `200 OK`**

Same structure as `POST /comparison/` response.

---

### `GET /api/v1/comparison/history`

Get the authenticated user's comparison history.

**Authentication:** Bearer token

**Response `200 OK`** (Paginated)

```json
{
  "success": true,
  "data": [
    {
      "comparison_id": "f6a7b8c9-d0e1-2345-fabc-456789012345",
      "product_count": 3,
      "created_at": "2026-11-21T15:05:00Z"
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 5, "total_pages": 1 }
}
```

---

## 15. Recommendation Endpoints (`/api/v1/recommendations/`)

---

### `POST /api/v1/recommendations/alternatives`

Find healthier alternatives to a given product, optionally filtered by nutritional constraints.

**Authentication:** Bearer token

**Request Body**

```json
{
  "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
  "constraints": {
    "max_sugar": 5.0,
    "min_protein": 0.0,
    "max_sodium": 200,
    "category": "Beverages"
  }
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `product_id` | UUID | ✅ | Reference product |
| `constraints.max_sugar` | float | ❌ | Maximum sugar (g per 100g) |
| `constraints.min_protein` | float | ❌ | Minimum protein (g per 100g) |
| `constraints.max_sodium` | float | ❌ | Maximum sodium (mg per 100g) |
| `constraints.category` | string | ❌ | Restrict alternatives to this category |

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "reference_product": { "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901", "product_name": "Coca-Cola Classic 330ml" },
    "alternatives": [
      {
        "product_id": "c3d4e5f6-a7b8-9012-cdef-123456789012",
        "product_name": "Sparkling Water (Lemon)",
        "nutriscore_grade": "A",
        "improvement_summary": "Zero sugar, zero calories. Significantly healthier choice.",
        "per_100g": { "energy_kcal": 0, "sugars_g": 0.0 }
      }
    ],
    "search_metadata": {
      "algorithm_used": "A*_SEARCH",
      "nodes_evaluated": 42,
      "path_cost_g": 0.15,
      "heuristic_cost_h": 0.32,
      "total_cost_f": 0.47,
      "search_latency_ms": 28.4,
      "target_nutritional_vector": {
        "sugars_g": 0.0,
        "sodium_mg": 120.0,
        "protein_g": 8.0
      }
    }
  }
}
```

---

### `GET /api/v1/recommendations/{product_id}/similar`

Find products that are nutritionally similar to the given product.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "similar_products": [
      {
        "product_id": "...",
        "product_name": "Pepsi Cola 330ml",
        "similarity_score": 0.98,
        "nutriscore_grade": "E"
      }
    ]
  }
}
```

---

### `GET /api/v1/recommendations/{product_id}/better`

Find products that are nutritionally better than the given product within the same category.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "better_products": [
      {
        "product_id": "...",
        "product_name": "San Pellegrino Sparkling Water",
        "nutriscore_grade": "A",
        "grade_improvement": "E → A",
        "sugar_reduction_g": 10.6
      }
    ]
  }
}
```

---

## 16. Assistant Endpoints (`/api/v1/assistant/`)

---

### `POST /api/v1/assistant/chat`

Send a message to the NutriScan AI assistant. Optionally provide a product context and session ID for multi-turn conversation.

**Authentication:** Bearer token

**Request Body**

```json
{
  "message": "Is this product suitable for a diabetic diet?",
  "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
  "session_id": "sess_abc123"
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `message` | string | ✅ | User message (max 1000 characters) |
| `product_id` | UUID | ❌ | Provide for product-specific advice |
| `session_id` | string | ❌ | Omit on first message; reuse to continue a conversation |

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "session_id": "sess_abc123",
    "response": "Coca-Cola Classic contains 10.6g of sugar per 100ml, which is very high. For a diabetic diet, this product is not recommended. Consider sugar-free or naturally flavoured sparkling water as an alternative.",
    "sources": ["product_nutrition", "who_diabetes_guidelines"],
    "follow_up_suggestions": [
      "Show me sugar-free alternatives.",
      "What is the glycaemic index of this product?"
    ],
    "responded_at": "2026-11-21T15:07:00Z"
  }
}
```

---

### `GET /api/v1/assistant/sessions/{session_id}/history`

Retrieve the full message history for a conversation session.

**Authentication:** Bearer token

**Path Parameters**

| Parameter | Type | Description |
|---|---|---|
| `session_id` | string | Session identifier |

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "session_id": "sess_abc123",
    "messages": [
      {
        "role": "user",
        "content": "Is this product suitable for a diabetic diet?",
        "timestamp": "2026-11-21T15:06:50Z"
      },
      {
        "role": "assistant",
        "content": "Coca-Cola Classic contains 10.6g of sugar per 100ml...",
        "timestamp": "2026-11-21T15:07:00Z"
      }
    ]
  }
}
```

---

### `DELETE /api/v1/assistant/sessions/{session_id}`

Delete a conversation session and its message history.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": null,
  "message": "Session deleted."
}
```

---

## 17. Dashboard Endpoints (`/api/v1/dashboard/`)

---

### `GET /api/v1/dashboard/summary`

Get the high-level summary statistics for the authenticated user.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "total_scans": 142,
    "products_analyzed": 98,
    "saved_products": 18,
    "comparisons": 11,
    "most_scanned_category": "Beverages",
    "average_nutriscore": "C"
  }
}
```

---

### `GET /api/v1/dashboard/recent-scans`

Get the user's most recent scans.

**Authentication:** Bearer token

**Query Parameters**

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `limit` | integer | ❌ | `10` | Number of scans to return (max 50) |

**Response `200 OK`**

```json
{
  "success": true,
  "data": [
    {
      "scan_id": "g7h8i9j0-k1l2-3456-mnop-567890123456",
      "product_name": "Coca-Cola Classic 330ml",
      "nutriscore_grade": "E",
      "scanned_at": "2026-11-21T14:30:00Z"
    }
  ]
}
```

---

### `GET /api/v1/dashboard/activity`

Get scanning activity as a time series for the given period.

**Authentication:** Bearer token

**Query Parameters**

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `period` | string | ❌ | `30d` | Time period: `7d`, `30d`, `90d`, `1y` |

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "period": "30d",
    "series": [
      { "date": "2026-10-22", "scans": 3 },
      { "date": "2026-10-23", "scans": 7 },
      { "date": "2026-11-21", "scans": 5 }
    ],
    "total_in_period": 142
  }
}
```

---

### `GET /api/v1/dashboard/category-distribution`

Get the distribution of scanned products across food categories (suitable for a pie chart).

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": [
    { "category": "Beverages", "count": 48, "percentage": 33.8 },
    { "category": "Snacks", "count": 32, "percentage": 22.5 },
    { "category": "Dairy", "count": 20, "percentage": 14.1 },
    { "category": "Other", "count": 42, "percentage": 29.6 }
  ]
}
```

---

### `GET /api/v1/dashboard/nutritional-trends`

Get rolling averages of key nutritional metrics across scanned products over time.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "period": "30d",
    "trends": [
      {
        "date": "2026-10-22",
        "avg_sugar_g": 9.4,
        "avg_fat_g": 7.2,
        "avg_protein_g": 4.1,
        "avg_nutriscore_numeric": 3.8
      }
    ]
  }
}
```

---

## 18. History Endpoints (`/api/v1/history/`)

---

### `GET /api/v1/history/scans`

Paginated list of the user's scan history with filtering and sorting.

**Authentication:** Bearer token

**Query Parameters**

| Parameter | Type | Default | Description |
|---|---|---|---|
| `page` | integer | `1` | Page number |
| `limit` | integer | `20` | Results per page (max 100) |
| `sort` | string | `scanned_at` | Sort field: `scanned_at`, `product_name`, `nutriscore_grade` |
| `order` | string | `desc` | Sort order: `asc` or `desc` |
| `search` | string | — | Filter by product name (partial match) |

**Example Request**

```
GET /api/v1/history/scans?page=1&limit=20&sort=scanned_at&order=desc&search=cola
```

**Response `200 OK`** (Paginated)

```json
{
  "success": true,
  "data": [
    {
      "scan_id": "g7h8i9j0-k1l2-3456-mnop-567890123456",
      "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
      "product_name": "Coca-Cola Classic 330ml",
      "barcode": "5000112637939",
      "nutriscore_grade": "E",
      "scan_method": "barcode",
      "scanned_at": "2026-11-21T14:30:00Z"
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 142, "total_pages": 8 }
}
```

---

### `GET /api/v1/history/scans/{scan_id}`

Retrieve full details of a single historical scan.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "scan_id": "g7h8i9j0-k1l2-3456-mnop-567890123456",
    "product": { "...": "full product object" },
    "nutrition": { "...": "nutrition object" },
    "prediction": { "...": "ML prediction object" },
    "scan_method": "barcode",
    "scanned_at": "2026-11-21T14:30:00Z"
  }
}
```

---

## 19. Saved Products Endpoints (`/api/v1/saved/`)

---

### `GET /api/v1/saved/`

Get the authenticated user's saved products list.

**Authentication:** Bearer token

**Query Parameters**

| Parameter | Type | Default | Description |
|---|---|---|---|
| `page` | integer | `1` | Page number |
| `limit` | integer | `20` | Results per page (max 100) |

**Response `200 OK`** (Paginated)

```json
{
  "success": true,
  "data": [
    {
      "saved_id": "h8i9j0k1-l2m3-4567-nopq-678901234567",
      "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
      "product_name": "Coca-Cola Classic 330ml",
      "nutriscore_grade": "E",
      "notes": "Bought at Tesco — avoid next time.",
      "saved_at": "2026-11-20T10:00:00Z"
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 18, "total_pages": 1 }
}
```

---

### `POST /api/v1/saved/`

Save a product to the user's list.

**Authentication:** Bearer token

**Request Body**

```json
{
  "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
  "notes": "Bought at Tesco — avoid next time."
}
```

| Field | Type | Required | Constraints |
|---|---|---|---|
| `product_id` | UUID | ✅ | Must be a valid existing product |
| `notes` | string | ❌ | Max 500 characters |

**Response `201 Created`**

```json
{
  "success": true,
  "data": {
    "saved_id": "h8i9j0k1-l2m3-4567-nopq-678901234567",
    "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "saved_at": "2026-11-21T15:05:00Z"
  },
  "message": "Product saved."
}
```

---

### `DELETE /api/v1/saved/{product_id}`

Remove a product from the user's saved list.

**Authentication:** Bearer token

**Path Parameters**

| Parameter | Type | Description |
|---|---|---|
| `product_id` | UUID | Product to remove from saved list |

**Response `200 OK`**

```json
{
  "success": true,
  "data": null,
  "message": "Product removed from saved list."
}
```

---

## 20. Experiments Endpoints (`/api/v1/experiments/`)

---

### `GET /api/v1/experiments/`

List all ML experiments tracked in the system.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": [
    {
      "experiment_id": "i9j0k1l2-m3n4-5678-opqr-789012345678",
      "experiment_name": "xgboost_hyperparam_tuning_v2",
      "model_type": "XGBoost",
      "status": "completed",
      "best_accuracy": 0.934,
      "created_at": "2026-09-15T08:00:00Z",
      "completed_at": "2026-09-25T18:00:00Z"
    }
  ]
}
```

---

### `GET /api/v1/experiments/{experiment_id}`

Get full details and all metrics for a specific experiment.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "experiment_id": "i9j0k1l2-m3n4-5678-opqr-789012345678",
    "experiment_name": "xgboost_hyperparam_tuning_v2",
    "model_type": "XGBoost",
    "parameters": {
      "n_estimators": 500,
      "max_depth": 6,
      "learning_rate": 0.05,
      "subsample": 0.8
    },
    "metrics": {
      "accuracy": 0.934,
      "f1_macro": 0.930,
      "roc_auc": 0.981
    },
    "runs": [
      {
        "run_id": "run_001",
        "accuracy": 0.912,
        "parameters": { "n_estimators": 200 }
      }
    ],
    "status": "completed",
    "created_at": "2026-09-15T08:00:00Z"
  }
}
```

**Possible Errors:** `ML_009`

---

### `GET /api/v1/experiments/production`

Get the currently deployed production models.

**Authentication:** Bearer token

**Response `200 OK`**

```json
{
  "success": true,
  "data": [
    {
      "model_name": "xgboost_nutriscore",
      "version": "2.3.1",
      "experiment_id": "i9j0k1l2-m3n4-5678-opqr-789012345678",
      "deployed_at": "2026-10-01T00:00:00Z",
      "accuracy": 0.934
    }
  ]
}
```

---

### `GET /api/v1/experiments/compare`

Compare two or more experiments side by side by their metrics.

**Authentication:** Bearer token

**Query Parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `experiment_ids` | string | ✅ | Comma-separated experiment UUIDs (min 2) |

**Example Request**

```
GET /api/v1/experiments/compare?experiment_ids=i9j0k1l2-...,j0k1l2m3-...
```

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "experiments": [
      {
        "experiment_id": "i9j0k1l2-...",
        "experiment_name": "xgboost_hyperparam_tuning_v2",
        "accuracy": 0.934,
        "f1_macro": 0.930
      },
      {
        "experiment_id": "j0k1l2m3-...",
        "experiment_name": "random_forest_baseline_v1",
        "accuracy": 0.912,
        "f1_macro": 0.908
      }
    ],
    "best_by_accuracy": "xgboost_hyperparam_tuning_v2"
  }
}
```

**Possible Errors:** `ML_010`

---

## 21. Admin Endpoints (`/api/v1/admin/`)

> **Role required:** `admin`  
> All endpoints in this section return `403 Forbidden` for `user`-role tokens.

---

### `GET /api/v1/admin/overview`

Get platform-wide KPI metrics.

**Authentication:** Bearer token (admin)

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "total_users": 10452,
    "active_users_30d": 3812,
    "total_scans": 982341,
    "total_products": 72000,
    "total_comparisons": 45321,
    "total_ml_predictions": 650000,
    "avg_nutriscore_grade": "C",
    "new_users_today": 48
  }
}
```

---

### `GET /api/v1/admin/users`

Paginated list of all users with optional filtering.

**Authentication:** Bearer token (admin)

**Query Parameters**

| Parameter | Type | Default | Description |
|---|---|---|---|
| `page` | integer | `1` | Page number |
| `limit` | integer | `20` | Results per page |
| `search` | string | — | Filter by name or email |
| `role` | string | — | Filter by role: `user` or `admin` |
| `is_active` | boolean | — | Filter by account status |

**Response `200 OK`** (Paginated)

```json
{
  "success": true,
  "data": [
    {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "email": "jane@example.com",
      "full_name": "Jane Doe",
      "role": "user",
      "is_active": true,
      "total_scans": 142,
      "created_at": "2026-01-15T10:30:00Z"
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 10452, "total_pages": 523 }
}
```

---

### `GET /api/v1/admin/users/{user_id}`

Get full profile details for a specific user.

**Authentication:** Bearer token (admin)

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "email": "jane@example.com",
    "full_name": "Jane Doe",
    "role": "user",
    "is_active": true,
    "email_verified": true,
    "total_scans": 142,
    "saved_products": 18,
    "last_login": "2026-11-21T08:00:00Z",
    "created_at": "2026-01-15T10:30:00Z"
  }
}
```

---

### `PUT /api/v1/admin/users/{user_id}/status`

Activate or deactivate a user account.

**Authentication:** Bearer token (admin)

**Request Body**

```json
{
  "is_active": false,
  "reason": "Violation of terms of service."
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `is_active` | boolean | ✅ | `true` to activate, `false` to deactivate |
| `reason` | string | ❌ | Admin note for audit log |

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "user_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "is_active": false,
    "updated_at": "2026-11-21T15:07:00Z"
  },
  "message": "User account deactivated."
}
```

---

### `GET /api/v1/admin/products`

Paginated list of all products in the system.

**Authentication:** Bearer token (admin)

**Query Parameters**

| Parameter | Type | Default | Description |
|---|---|---|---|
| `page` | integer | `1` | Page number |
| `limit` | integer | `20` | Results per page |

**Response `200 OK`** (Paginated)

```json
{
  "success": true,
  "data": [
    {
      "product_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
      "product_name": "Coca-Cola Classic 330ml",
      "barcode": "5000112637939",
      "category": "Beverages",
      "nutriscore_grade": "E",
      "scan_count": 1204,
      "created_at": "2026-01-20T09:00:00Z"
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 72000, "total_pages": 3600 }
}
```

---

### `GET /api/v1/admin/ml/models`

Get all ML model versions across all models.

**Authentication:** Bearer token (admin)

**Response `200 OK`**

```json
{
  "success": true,
  "data": [
    {
      "model_name": "random_forest_nutriscore",
      "versions": [
        { "version": "1.0.0", "status": "production", "deployed_at": "2026-11-20T00:00:00Z" },
        { "version": "0.9.0", "status": "retired", "deployed_at": "2026-10-01T00:00:00Z" }
      ]
    }
  ]
}
```

---

### `POST /api/v1/admin/ml/models/deploy`

Deploy a specific trained model version to production or roll back to a previously retired model version.

**Authentication:** Bearer token (admin role required via backend RBAC)

**Backend Governance & Safety Guarantees:**
- **Role-Based Access Control (RBAC):** Strictly restricted to `admin` JWT claims; unauthorized requests receive `403 Forbidden`.
- **Pre-Deployment Model Validation:**
  1. *Artifact Integrity Check:* Validates serialized model binary exists on disk and loads cleanly via `joblib`.
  2. *Schema Compatibility Check:* Validates model input feature signature matches the current data preprocessor.
  3. *Performance Regression Gate:* Verifies model validation F1-score meets minimum quality thresholds.
  4. *Inference Latency Benchmark:* Executes a dry-run inference batch ensuring CPU latency is within operational limits (<50ms).
- **Immutable Audit Logging:** Every deployment/rollback event records an audit log entry (`admin_id`, `model_name`, `from_version`, `to_version`, `reason`, `ip_address`, `timestamp`).
- **Atomic Rollback Protection:** The deployment transaction updates the model registry pointer atomically. If validation fails or runtime errors occur during warm-up, the system automatically falls back to the previous stable version without service disruption.

**Request Body**

```json
{
  "model_name": "random_forest_nutriscore",
  "version": "0.9.0",
  "reason": "Rollback to v0.9.0 due to validation latency anomaly in v1.0.0."
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `model_name` | string | ✅ | Identifier of the model to deploy or roll back |
| `version` | string | ✅ | Version tag to set as active production model |
| `reason` | string | ❌ | Administrative reason for audit log |

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "model_name": "random_forest_nutriscore",
    "active_version": "0.9.0",
    "previous_version": "1.0.0",
    "status": "production",
    "audit_log_id": "c1d2e3f4-a5b6-7890-bcde-123456789012",
    "validation_summary": {
      "artifact_verified": true,
      "feature_signature_match": true,
      "benchmark_latency_ms": 14.2
    },
    "updated_at": "2026-11-21T15:30:00Z"
  },
  "message": "Model version 0.9.0 successfully deployed to production."
}
```

**Possible Errors:** `AUTH_002` (Forbidden - not admin), `ML_001` (Model not found), `ML_005` (Validation check failed)

---

### `GET /api/v1/admin/ml/experiments`

Get all ML experiments across all model types.

**Authentication:** Bearer token (admin)

**Response `200 OK`** (Paginated — same structure as `GET /experiments/`)

---

### `GET /api/v1/admin/analytics/usage`

Get platform usage statistics over time.

**Authentication:** Bearer token (admin)

**Query Parameters**

| Parameter | Type | Default | Description |
|---|---|---|---|
| `period` | string | `30d` | Time period: `7d`, `30d`, `90d`, `1y` |
| `granularity` | string | `daily` | Granularity: `hourly`, `daily`, `weekly`, `monthly` |

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "period": "30d",
    "granularity": "daily",
    "series": [
      {
        "date": "2026-10-22",
        "total_scans": 3240,
        "new_users": 42,
        "active_users": 1105,
        "api_requests": 48500
      }
    ]
  }
}
```

---

## 22. Data Models

### User Object

```json
{
  "id": "UUID",
  "email": "string",
  "full_name": "string",
  "role": "user | admin",
  "is_active": "boolean",
  "email_verified": "boolean",
  "created_at": "ISO 8601 datetime",
  "updated_at": "ISO 8601 datetime"
}
```

### Product Object

```json
{
  "product_id": "UUID",
  "barcode": "string",
  "product_name": "string",
  "brand": "string",
  "category": "string",
  "quantity": "string",
  "countries": ["string"],
  "nutriscore_grade": "A | B | C | D | E | null",
  "nova_group": "1 | 2 | 3 | 4 | null",
  "image_url": "string | null",
  "created_at": "ISO 8601 datetime"
}
```

### Nutrition Object

```json
{
  "product_id": "UUID",
  "per_100g": {
    "energy_kj": "float",
    "energy_kcal": "float",
    "fat_g": "float",
    "saturated_fat_g": "float",
    "carbohydrates_g": "float",
    "sugars_g": "float",
    "fiber_g": "float",
    "proteins_g": "float",
    "salt_g": "float",
    "sodium_mg": "float"
  },
  "per_serving": {
    "serving_size_g": "float",
    "energy_kcal": "float"
  }
}
```

### ML Prediction Object

```json
{
  "prediction_id": "UUID",
  "product_id": "UUID",
  "predicted_grade": "A | B | C | D | E",
  "confidence": "float (0–1)",
  "probabilities": {
    "A": "float",
    "B": "float",
    "C": "float",
    "D": "float",
    "E": "float"
  },
  "model_version": "string",
  "predicted_at": "ISO 8601 datetime"
}
```

### Scan Object

```json
{
  "scan_id": "UUID",
  "user_id": "UUID",
  "product_id": "UUID",
  "scan_method": "barcode | qr | ocr | manual",
  "scanned_at": "ISO 8601 datetime"
}
```

---

## 23. Pagination

All list endpoints that return multiple items use cursor-free **page-based pagination**.

### Request

Append `page` and `limit` query parameters:

```
GET /api/v1/history/scans?page=2&limit=20
```

### Response Envelope

```json
{
  "success": true,
  "data": [ "..." ],
  "pagination": {
    "page": 2,
    "limit": 20,
    "total": 142,
    "total_pages": 8
  }
}
```

| Field | Description |
|---|---|
| `page` | Current page (1-indexed) |
| `limit` | Items returned per page |
| `total` | Total number of matching records |
| `total_pages` | Total number of pages (`ceil(total / limit)`) |

> When `page` exceeds `total_pages`, the `data` array is empty and `success` is `true`.

---

## 24. Changelog

| Version | Date | Changes |
|---|---|---|
| `v1.0.0` | 2026-11-21 | Initial public release. All endpoints documented above. |

---

*NutriScan AI API Documentation — © 2026 NutriScan AI. All rights reserved.*
