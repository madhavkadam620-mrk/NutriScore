# NutriScan AI – Authentication and Security Architecture

> **Project Title:** An Explainable Machine Learning Framework for Packaged Food Ingredient Analysis, Nutritional Risk Classification and Intelligent Product Recommendation  
> **Document Version:** 1.0.0  
> **Last Updated:** 2026-11-21  
> **Security Classification:** Strict Enterprise Standard / OWASP Top 10 Compliant  

---

## Table of Contents

1. [Authentication Philosophy & Dual-Token Architecture](#1-authentication-philosophy--dual-token-architecture)
2. [Why Not LocalStorage? Threat Modeling Analysis](#2-why-not-localstorage-threat-modeling-analysis)
3. [End-to-End Cryptographic Token Flows](#3-end-to-end-cryptographic-token-flows)
   - [3.1 User Registration & Verification Flow](#31-user-registration--verification-flow)
   - [3.2 User Login & Session Establishment](#32-user-login--session-establishment)
   - [3.3 Authenticated API Requests & Header Interception](#33-authenticated-api-requests--header-interception)
   - [3.4 Silent Token Refresh & Request Queueing](#34-silent-token-refresh--request-queueing)
   - [3.5 Secure Logout & Token Revocation](#35-secure-logout--token-revocation)
   - [3.6 Browser Page Refresh & State Hydration](#36-browser-page-refresh--state-hydration)
   - [3.7 Password Reset & Account Recovery](#37-password-reset--account-recovery)
4. [JSON Web Token (JWT) Schema & Claims Specification](#4-json-web-token-jwt-schema--claims-specification)
5. [Password Hashing, Validation & Strength Estimation](#5-password-hashing-validation--strength-estimation)
6. [Role-Based Access Control (RBAC)](#6-role-based-access-control-rbac)
7. [Distributed Rate Limiting & Abuse Prevention](#7-distributed-rate-limiting--abuse-prevention)
8. [Cross-Origin Resource Sharing (CORS) Configuration](#8-cross-origin-resource-sharing-cors-configuration)
9. [HTTP Security Headers Matrix](#9-http-security-headers-matrix)
10. [Input Validation & Injection Prevention (Zod & Pydantic)](#10-input-validation--injection-prevention-zod--pydantic)
11. [User Data Isolation & Privacy Guarantees](#11-user-data-isolation--privacy-guarantees)
12. [Secrets Management & Environment Configurations](#12-secrets-management--environment-configurations)
13. [Frontend Security Checklist & Verification](#13-frontend-security-checklist--verification)

---

## 1. Authentication Philosophy & Dual-Token Architecture

Security in NutriScan AI is engineered to protect user privacy, prevent unauthorized administrative access, and defend against common web application vulnerabilities (OWASP Top 10).

We implement a hardened **Dual-Token Authentication Architecture**:

| Token Attribute | Access Token | Refresh Token |
|---|---|---|
| **Token Type** | Signed JSON Web Token (JWT) | Cryptographically Secure Random Opaque String / Hash |
| **Storage Location** | Transient React Memory (`AuthContext` state) | `HttpOnly` SameSite Cookie |
| **Client Script Access** | Yes (in memory only) | **Strictly Inaccessible** (`document.cookie` cannot read) |
| **Transmission Mechanism**| `Authorization: Bearer <token>` Header | Automatic HTTP Cookie header on `/api/v1/auth/refresh` |
| **Lifespan** | 15 minutes | 7 days (604,800 seconds) |
| **Revocation Strategy** | Ephemeral; expires automatically | Database-backed revocation in `refresh_tokens` & Redis |

---

## 2. Why Not LocalStorage? Threat Modeling Analysis

A widespread anti-pattern in modern web development is storing JWT access tokens in the browser's `localStorage` or `sessionStorage`. NutriScan AI strictly prohibits this practice based on formal threat modeling:

```
+---------------------------------------------------------------------------------------+
|                                    THREAT VECTORS                                     |
+---------------------------------------------------------------------------------------+
|  Attack Vector: Cross-Site Scripting (XSS)                                            |
|  - If an attacker injects arbitrary JavaScript via an npm dependency or malicious     |
|    rich content, the script executes with full DOM privileges.                        |
|  - With localStorage: `const stolen = localStorage.getItem('token');`                 |
|    The attacker instantly exfiltrates long-lived user credentials.                     |
|                                                                                       |
|  - With In-Memory + HttpOnly Cookie:                                                  |
|    1. The in-memory access token is wiped upon browser tab closure.                   |
|    2. The refresh token cookie has the `HttpOnly` flag set, meaning browser engines   |
|       strictly block JavaScript from reading it via `document.cookie`.                |
|    3. XSS cannot extract the refresh token.                                           |
+---------------------------------------------------------------------------------------+
|  Attack Vector: Cross-Site Request Forgery (CSRF)                                     |
|  - Browsers automatically send cookies on cross-origin requests unless restricted.    |
|  - NutriScan AI sets `SameSite=Lax` (or `SameSite=Strict`), ensuring that             |
|    third-party origins cannot forge background refresh requests.                      |
|  - The access token itself is NEVER sent via cookies; it must be explicitly placed in |
|    the `Authorization` header by Axios code, making CSRF impossible for all main APIs.|
+---------------------------------------------------------------------------------------+
```

---

## 3. End-to-End Cryptographic Token Flows

### 3.1 User Registration & Verification Flow
1. User completes the registration form with Full Name, Email, Password, and Terms acceptance.
2. The frontend validates formatting via a Zod schema before dispatching `POST /api/v1/auth/register`.
3. The backend hashes the password using `bcrypt` (cost factor 12) and generates a 32-byte cryptographically secure verification token (`secrets.token_urlsafe(32)`).
4. The token is hashed (SHA-256) and saved in the `email_verifications` table with a 24-hour expiration.
5. An email is dispatched with the link: `https://<domain>/verify-email?token=<token>`.
6. The user lands on `EmailVerificationPage`, which calls `POST /api/v1/auth/verify-email`. Upon confirmation, `is_verified` is toggled to `TRUE`.

### 3.2 User Login & Session Establishment
1. User submits email and password via `LoginPage`.
2. Frontend dispatches `POST /api/v1/auth/login`.
3. Backend verifies user exists, confirms `is_verified == true`, and evaluates `bcrypt.checkpw(password, hash)`.
4. If valid:
   - Backend generates a 15-minute Access Token (JWT).
   - Backend generates a 7-day Refresh Token, stores its SHA-256 hash in `refresh_tokens`, and binds it in Redis.
   - Backend issues HTTP response containing:
     - **Body:** `{ success: true, data: { access_token: "...", token_type: "bearer", user: { id, email, full_name, role } } }`
     - **Response Header:** `Set-Cookie: refresh_token=<opaque_token>; Path=/api/v1/auth; Max-Age=604800; HttpOnly; Secure; SameSite=Lax`
5. The frontend stores `access_token` in React memory (`AuthContext`), caches the non-sensitive `user` profile object in localStorage, and navigates to `/dashboard`.

### 3.3 Authenticated API Requests & Header Interception
For all subsequent API calls:
1. The centralized Axios request interceptor retrieves `accessToken` from `AuthContext`.
2. If present, it attaches the header: `Authorization: Bearer <accessToken>`.
3. Backend middleware validates the JWT cryptographic signature and checks expiration.

### 3.4 Silent Token Refresh & Request Queueing
When the 15-minute access token expires during an active session:

```
[Client Request: GET /api/v1/products/...]
                     |
                     v
             [Backend Returns: 401 Unauthorized]
                     |
                     v
   [Axios Response Interceptor Catches 401]
                     |
         +-----------+-----------+
         | Is Refreshing Already? |
         +-----------+-----------+
         /                       \
       (Yes)                    (No)
        |                         |
   (Enqueue Request           (Set isRefreshing = true)
    in Pending Queue)             |
        |                         v
        |             [POST /api/v1/auth/refresh]
        |             (Browser auto-sends HttpOnly Cookie)
        |                         |
        |                         v
        |             [Backend Validates Cookie]
        |             - Checks expiration in DB/Redis
        |             - Issues new Access Token JWT
        |                         |
        |                         v
        +<--------- [Update Memory State with New Token]
                    [Replay Queued Requests with New Token]
```

### 3.5 Secure Logout & Token Revocation
1. User clicks *Sign Out* in the navigation header.
2. Frontend dispatches `POST /api/v1/auth/logout`.
3. Backend marks the refresh token as revoked (`revoked_at = NOW()`) in PostgreSQL and removes the active session key from Redis.
4. Backend issues an expired cookie header: `Set-Cookie: refresh_token=; Max-Age=0; Path=/api/v1/auth; HttpOnly; Secure; SameSite=Lax`.
5. Frontend clears `accessToken` and `user` state from memory, deletes the cached profile, and redirects to `/login`.

### 3.6 Browser Page Refresh & State Hydration
1. When a user hard-refreshes the browser (`F5`), all in-memory React state is cleared.
2. The root `AuthProvider` mounts with `isLoading = true`.
3. It immediately dispatches a background request to `POST /api/v1/auth/refresh`.
4. The browser automatically attaches the `refresh_token` cookie.
5. If the session is valid: the backend returns a fresh access token; `AuthContext` hydrates user state and sets `isLoading = false`.
6. If the refresh token is missing or expired: the app clears user state, sets `isLoading = false`, and allows the route guard to redirect to `/login`.

### 3.7 Password Reset & Account Recovery
1. User requests reset via `ForgotPasswordPage`.
2. Backend generates a 32-byte cryptographic token, stores its hash in `password_resets` with a 1-hour expiration, and dispatches a reset link.
3. User opens `ResetPasswordPage?token=...`, enters a new password, and submits.
4. Backend validates token validity and non-use (`used_at IS NULL`), updates `password_hash`, marks the token as used, and invalidates all existing user refresh tokens in Redis to force re-login on all devices.

---

## 4. JSON Web Token (JWT) Schema & Claims Specification

Access tokens are signed using the HMAC-SHA256 (`HS256`) algorithm with a 256-bit secret key.

### Token Header
```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

### Token Payload (Standard Claims)
```json
{
  "sub": "b2f6c9d0-8a1e-4c3b-9e5f-1a2b3c4d5e6f",
  "email": "user@example.com",
  "full_name": "Jane Doe",
  "role": "user",
  "type": "access",
  "iat": 1732185600,
  "exp": 1732186500,
  "jti": "d4e5f6a7-b8c9-0d1e-2f3a-4b5c6d7e8f9a"
}
```

- `sub`: User's immutable PostgreSQL UUID primary key.
- `role`: Role claim (`user` or `admin`) used for role-based authorization.
- `type`: Explicitly set to `"access"` to prevent token substitution attacks.
- `exp`: Epoch timestamp set strictly to `iat + 900` (15 minutes).

---

## 5. Password Hashing, Validation & Strength Estimation

### 5.1 Storage Hashing (Bcrypt)
Plaintext passwords are never logged, cached, or persisted. Passwords are processed using `bcrypt` with a cost factor of $12$ ($2^{12} = 4,096$ iterations).

### 5.2 Password Complexity Policy
Enforced via client Zod schema and backend Pydantic models:
- Minimum length: 8 characters; Maximum length: 128 characters.
- Must contain at least one uppercase ASCII letter (`A-Z`).
- Must contain at least one lowercase ASCII letter (`a-z`).
- Must contain at least one numeric digit (`0-9`).
- Must contain at least one special symbol (`!@#$%^&*()_+-=[]{}|;:,.<>?`).

### 5.3 Client-Side Entropy & Strength Estimation
The registration form features a real-time visual strength indicator computing Shannon entropy:
- **Weak (Red):** $< 40$ bits entropy.
- **Fair (Yellow):** $40 - 60$ bits entropy.
- **Good (Light Green):** $60 - 80$ bits entropy.
- **Strong (Dark Green):** $> 80$ bits entropy.

---

## 6. Role-Based Access Control (RBAC)

NutriScan AI defines two canonical system roles:

| Role | Permissions & Operational Scope |
|---|---|
| **`user`** | Perform scans, view nutrition analysis, run ML predictions, compare products, access AI food assistant, view personal scan history and saved products. |
| **`admin`** | All `user` permissions plus: access Admin Dashboard, view registered users, toggle user account active status, monitor product database completeness, inspect ML experiment runs, and manage production model registry. |

### Backend Authorization Guard
FastAPI dependencies strictly enforce roles on incoming requests:
```python
def require_admin(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Administrative privileges required")
    return current_user
```

### Frontend Route Guards
- `ProtectedRoute.tsx`: Validates `isAuthenticated`.
- `AdminRoute.tsx`: Validates `user.role === 'admin'`. Unauthorized users are redirected to `/dashboard` with an alert. Frontend checks are convenience only; the backend is the authoritative security boundary.

---

## 7. Distributed Rate Limiting & Abuse Prevention

Rate limiting is enforced at the API gateway layer using Redis sliding window counters:

| Target Endpoint | Rate Limit Threshold | Penalty for Breach |
|---|---|---|
| `POST /api/v1/auth/login` | 5 attempts per 15 minutes per IP/Email | HTTP 429 Too Many Requests; 15-minute cooldown |
| `POST /api/v1/auth/forgot-password` | 3 requests per 60 minutes per Email | HTTP 429 Too Many Requests |
| `POST /api/v1/scanner/ocr` | 10 image uploads per minute per User | HTTP 429; Celery queue protection |
| General Authenticated Endpoints | 120 requests per minute per User | HTTP 429 |
| Public Unauthenticated Endpoints | 30 requests per minute per IP | HTTP 429 |

---

## 8. Cross-Origin Resource Sharing (CORS) Configuration

FastAPI is configured to restrict cross-origin access strictly to designated frontend domains:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",          # Local Vite development server
        "https://nutriscan.example.com"    # Production client domain
    ],
    allow_credentials=True,               # Required for HttpOnly cookies
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-Requested-With"],
    max_age=86400                         # Pre-flight cache duration (24h)
)
```

---

## 9. HTTP Security Headers Matrix

Nginx and FastAPI enforce modern security headers:

| Header | Production Value | Purpose |
|---|---|---|
| `X-Content-Type-Options` | `nosniff` | Prevents MIME-type sniffing |
| `X-Frame-Options` | `DENY` | Prevents clickjacking within iframes |
| `X-XSS-Protection` | `1; mode=block` | Enables legacy browser XSS filters |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains; preload` | Forces HTTPS communication |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Protects sensitive URL parameters |
| `Content-Security-Policy` | `default-src 'self'; script-src 'self'; img-src 'self' data: https:;` | Restricts resource loading origins |

---

## 10. Input Validation & Injection Prevention (Zod & Pydantic)

- **SQL Injection Prevention:** All database operations utilize SQLAlchemy 2.0 ORM with parameterized queries. Raw string concatenation in SQL statements is strictly prohibited.
- **NoSQL / Redis Injection:** Redis keys use strictly validated UUID prefixes (`session:{uuid}`).
- **XSS Prevention in UI:** React escapes all JSX expressions by default. Use of `dangerouslySetInnerHTML` is prohibited across the entire codebase.
- **Client & Server Schema Mirroring:** Input data is validated on the client via Zod schemas and re-validated on the server via Pydantic v2 schemas.

---

## 11. User Data Isolation & Privacy Guarantees

NutriScan AI enforces strict row-level user data isolation:
- Every query accessing `user_scans`, `saved_products`, `product_comparisons`, or `chat_messages` enforces:
  `WHERE user_id = :authenticated_user_id`
- The `user_id` is extracted directly from the verified JWT `sub` claim on the server, never accepted from user-supplied URL parameters or request bodies.
- Users cannot access, modify, or delete scan history or saved items belonging to other accounts.

---

## 12. Secrets Management & Environment Configurations

- **`.env.example`:** Committed to version control; documents every required configuration key with dummy placeholder values.
- **`.env`:** Strictly excluded via `.gitignore`; contains live production secrets (database credentials, JWT secret keys, Redis connection strings).
- **Secret Key Rotation:** The JWT signing secret is generated as a 256-bit cryptographically secure string (`openssl rand -hex 32`).

---

## 13. Frontend Security Checklist & Verification

```
[X] 1. Zero access or refresh tokens stored in localStorage or sessionStorage.
[X] 2. Access tokens held solely in React memory state (cleared on tab close).
[X] 3. Refresh token managed via HttpOnly, Secure, SameSite=Lax cookie.
[X] 4. Centralized Axios interceptor automatically manages silent 401 refresh.
[X] 5. Role-based routing guards protect authenticated and administrative views.
[X] 6. All forms validated using Zod schemas with regex complexity enforcement.
[X] 7. Zero usage of dangerouslySetInnerHTML across all React components.
[X] 8. Production builds served strictly over HTTPS.
[X] 9. API URL injected via environment variable (VITE_API_URL).
[X] 10. Destructive actions (account deletion, item removal) require modal confirmation.
```
