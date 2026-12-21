# ReCommerce – REST API v1 Architecture

**Document ID:** REC-API-001  
**Version:** 1.0  
**Base URL:** `/api/v1/`  
**Documentation:** OpenAPI 3.0 (`/api/v1/schema/` & `/api/v1/docs/` via `drf-spectacular`)

---

## 1. API Design Standards

- **Authentication:** `Authorization: Bearer <access_token>` (Simple JWT with refresh token rotation & blacklisting).
- **Standard Success Envelope:**
  ```json
  {
    "success": true,
    "data": {},
    "meta": { "page": 1, "page_size": 20, "total": 100 }
  }
  ```
- **Standard Error Envelope:**
  ```json
  {
    "success": false,
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Invalid input data.",
      "details": {}
    }
  }
  ```
- **Filtering, Search & Sorting:** `django-filter` (`?category=&condition_grade=&min_price=&max_price=&is_inspected=true`), `?search=`, `?ordering=-created_at`.
- **Idempotency:** `Idempotency-Key` header required on `/checkout/`, `/payments/`, `/refunds/`, and `/settlements/` mutation endpoints.
- **Throttling:** Redis-backed DRF rate limits (strict limits on `/auth/otp/*`, `/auth/login/`, and public write endpoints).

---

## 2. Endpoint Module Map

| Module Prefix | Key Endpoints | Primary Roles |
| :--- | :--- | :--- |
| `/api/v1/auth/` | `POST register/`, `POST login/`, `POST refresh/`, `POST logout/`, `POST otp/send/`, `POST otp/verify/` | Guest, All |
| `/api/v1/users/` | `GET/PATCH me/`, `CRUD addresses/`, `GET verifications/` | Customer+ |
| `/api/v1/sellers/` | `POST register/`, `GET/PATCH me/`, `POST documents/`, `GET earnings/`, `GET payouts/` | Individual/Business Seller |
| `/api/v1/businesses/` | `POST create/`, `GET/PATCH me/`, `CRUD members/`, `GET/POST subscriptions/`, `GET analytics/` | Business Seller |
| `/api/v1/categories/` | `GET /`, `GET {slug}/`, `GET {slug}/attributes/` | Public (Read), Admin (Write) |
| `/api/v1/products/` | `GET /`, `GET {id}/`, `POST /`, `PATCH/DELETE {id}/`, `POST {id}/images/`, `POST {id}/favorite/`, `GET compare/` | Public (Read), Seller (Write own) |
| `/api/v1/inventory/` | `GET /`, `PATCH {id}/`, `GET {id}/movements/` | Seller (Own), Admin |
| `/api/v1/cart/` | `GET /`, `POST items/`, `PATCH/DELETE items/{id}/`, `POST apply-coupon/` | Customer |
| `/api/v1/wishlist/` | `GET /`, `POST items/`, `DELETE items/{id}/` | Customer |
| `/api/v1/checkout/` | `POST summary/`, `POST confirm/` (atomic reservation + Razorpay order) | Customer |
| `/api/v1/orders/` | `GET /`, `GET {id}/`, `POST {id}/cancel/`, `PATCH {id}/status/`, `GET {id}/invoice/` | Customer, Seller, Ops, Admin |
| `/api/v1/payments/` | `POST verify/`, `POST webhook/razorpay/` (HMAC verified), `GET transactions/` | Customer (Verify), RZP (Webhook), Finance |
| `/api/v1/refunds/` | `POST request/`, `GET /`, `POST {id}/approve/`, `POST {id}/process/` | Customer, Seller, Finance |
| `/api/v1/commissions/` | `GET /`, `GET summary/` | Seller (Own), Finance, Admin |
| `/api/v1/settlements/` | `GET /`, `POST generate/`, `POST {id}/payout/` | Seller (Own), Finance |
| `/api/v1/inspections/` | `POST requests/`, `GET requests/`, `POST {id}/assign/`, `POST {id}/submit-result/`, `GET {id}/report/` | Seller, Inspector, Ops, Admin |
| `/api/v1/shipments/` | `POST /`, `GET {id}/`, `POST {id}/tracking/`, `POST pickup-requests/` | Seller, Ops, Customer (Read) |
| `/api/v1/reviews/` | `GET products/{id}/`, `POST products/{id}/`, `POST sellers/{id}/` | Public (Read), Verified Buyer (Write) |
| `/api/v1/disputes/` | `POST /`, `GET /`, `POST {id}/messages/`, `POST {id}/resolve/` | Customer, Seller, Support, Admin |
| `/api/v1/support/` | `POST tickets/`, `GET tickets/`, `POST tickets/{id}/messages/`, `PATCH tickets/{id}/` | Customer, Seller, Support |
| `/api/v1/notifications/` | `GET /`, `PATCH {id}/read/`, `GET/PATCH preferences/` | Authenticated |
| `/api/v1/admin/` | `GET dashboard/`, `CRUD users/`, `POST sellers/{id}/verify/`, `POST products/{id}/moderate/`, `CRUD categories/`, `CRUD campaigns/`, `GET audit-logs/`, `CRUD settings/` | Moderator, Ops, Finance, Admin, Super Admin |
