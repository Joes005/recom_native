# ReCommerce – System Architecture

**Document ID:** REC-ARCH-001  
**Version:** 1.0  
**Phase:** Phase 2 – System Architecture & Database ERD

---

## 1. High-Level Architecture

ReCommerce follows a decoupled **SPA + REST API + Async Worker** architecture containerized with Docker for consistent local development and production deployment.

```mermaid
flowchart TB
    User["Web / Mobile Clients"] --> Nginx["Reverse Proxy / HTTPS (Nginx)"]
    Nginx --> Frontend["React 18 + Vite + Tailwind SPA"]
    Nginx --> Backend["Django + DRF API (/api/v1/)"]

    Backend --> Postgres[("PostgreSQL 16 (Primary DB)")]
    Backend --> Redis[("Redis (Cache, Broker, Rate Limit)")]
    Backend --> S3["S3-Compatible Object Storage"]
    Backend --> Razorpay["Razorpay Payment Gateway"]

    Redis --> CeleryWorker["Celery Worker (Invoices, Emails, SMS, Media)"]
    Redis --> CeleryBeat["Celery Beat (Settlements, Expired Reservations)"]
    CeleryWorker --> Postgres
    CeleryWorker --> S3
    CeleryWorker --> Notif["Email & SMS Providers"]
    pgAdmin["pgAdmin 4 (DB Admin)"] --> Postgres
```

---

## 2. Backend Modular Architecture (Django)

Rather than a monolithic app, the Django backend is structured into domain-aligned apps under `backend/apps/`, sharing cross-cutting utilities in `backend/core/`.

```text
backend/
├── config/                     # Settings (base, dev, prod), root urls, wsgi/asgi, celery.py
├── core/                       # Shared base models (UUID/Timestamp), permissions, pagination,
│                               # exception handlers, S3 storage helpers, audit mixins, idempotency
├── apps/
│   ├── accounts/               # User, UserProfile, UserAddress, Role, Permission, UserVerification, JWT/OTP
│   ├── sellers/                # BusinessAccount, BusinessMember, SellerProfile, SellerStore, SellerDocument,
│   │                           # SellerVerification, SellerSubscription
│   ├── catalog/                # Category, Brand, CategoryAttribute, Product, ProductVariant,
│   │                           # ProductAttribute, ProductImage, ProductCondition, StatusHistory, Favorite
│   ├── inventory/              # Inventory, InventoryMovement (atomic reservations & stock ledger)
│   ├── shopping/               # Cart, CartItem, Wishlist, WishlistItem, Coupon, CouponRedemption
│   ├── orders/                 # Order, OrderItem, OrderAddress, OrderStatusHistory, Checkout service
│   ├── payments/               # Payment, PaymentTransaction, Refund, Commission, SellerSettlement,
│   │                           # PayoutTransaction, Invoice, Razorpay webhooks
│   ├── inspections/            # InspectionRequest, Inspector, InspectionAssignment, InspectionChecklist,
│   │                           # InspectionResult, InspectionMedia
│   ├── logistics/              # Shipment, ShipmentItem, DeliveryPartner, TrackingEvent, PickupRequest
│   ├── communications/         # Notification, NotificationPreference, Conversation, Message,
│   │                           # SupportTicket, SupportMessage
│   ├── trust/                  # Review, SellerReview, Dispute, DisputeMessage, FraudReport, ModerationAction
│   └── admin_ops/              # PlatformSetting, AdminAuditLog, PromotionalCampaign, Banner, SalesReport
├── manage.py
├── requirements/               # base.txt, dev.txt, prod.txt
└── Dockerfile
```

### Key Backend Design Decisions
1. **Service Layer Pattern:** Business-critical logic (checkout reservation, Razorpay webhook handling, refund math, settlement calculation, inspection grading) lives in `services.py` modules inside each app—keeping DRF views/serializers thin and testable.
2. **Row-Level Locking:** `Inventory` updates during checkout use `transaction.atomic()` with `select_for_update()` to prevent concurrent double-purchase of `quantity = 1` pre-owned items.
3. **Reservation Expiry:** Unpaid checkout reservations expire automatically via a periodic Celery Beat task (`release_expired_reservations`), returning reserved stock back to available inventory.
4. **Private vs. Public Media:** Product/banner images live in a public-read S3 prefix (or CDN), while KYC documents, inspection evidence, and GST invoices live in a private S3 prefix served only via time-limited pre-signed URLs after RBAC checks.

---

## 3. Frontend Modular Architecture (React + Vite)

```text
frontend/
├── public/
├── src/
│   ├── assets/                 # Static brand assets, icons, placeholders
│   ├── components/             # Shared UI primitives (Button, Input, Modal, Table, Skeleton,
│   │                           # EmptyState, ConditionBadge, PriceDisplay, Pagination)
│   ├── layouts/                # 4 Role-Scoped Shells:
│   │                           #   PublicLayout, BuyerLayout, SellerLayout, OpsAdminLayout
│   ├── features/               # Domain-colocated components, hooks & API calls:
│   │                           #   auth, marketplace, productDetail, cartCheckout, buyerOrders,
│   │                           #   sellerDashboard, businessTeam, inspections, logistics,
│   │                           #   support, finance, moderation, adminGovernance
│   ├── pages/                  # Route-level page components
│   ├── routes/                 # React Router v6 config + ProtectedRoute / RoleGuard
│   ├── services/               # Axios instance (JWT attach + refresh interceptor) & API modules
│   ├── hooks/                  # Reusable hooks (useDebounce, usePagination, usePermissions)
│   ├── context/                # AuthContext, CartContext, NotificationContext
│   ├── store/                  # Lightweight client state (filters, comparison list)
│   ├── validations/            # Zod schemas paired with React Hook Form
│   ├── utils/                  # Currency formatting (INR ₹), date helpers, grade labels
│   └── styles/                 # Tailwind config, CSS variables, design tokens
├── index.html
├── package.json
└── Dockerfile
```

---

## 4. Critical Transaction & Trust Flows

### 4.1 Atomic Checkout & Payment Verification Flow

```mermaid
sequenceDiagram
    participant Buyer as Buyer (React)
    participant API as Django Checkout API
    participant DB as PostgreSQL
    participant RZP as Razorpay
    participant Celery as Celery Worker

    Buyer->>API: POST /api/v1/checkout/ (address_id, coupon_code, idempotency_key)
    API->>DB: BEGIN TRANSACTION + SELECT FOR UPDATE on Inventory
    alt Insufficient Stock
        DB-->>API: Rollback
        API-->>Buyer: 409 Conflict (Out of stock)
    else Stock Available
        API->>DB: Deduct available_qty, add reserved_qty, create InventoryMovement
        API->>DB: Create Order + OrderItem (snapshots) + OrderAddress (snapshot)
        API->>RZP: Create Razorpay Order (amount in paise)
        RZP-->>API: razorpay_order_id
        API->>DB: Create Payment (status=PENDING) + COMMIT
        API-->>Buyer: 201 Created (order_id, razorpay_order_id, key_id)
    end

    Buyer->>RZP: Complete Payment in Razorpay Checkout
    RZP->>API: POST /api/v1/payments/webhook/ (X-Razorpay-Signature)
    API->>API: Verify HMAC-SHA256 Signature
    API->>DB: Idempotent update Payment=PAID, Order=PAID, commit Inventory
    API->>Celery: Queue Invoice PDF + Email/SMS notifications
    API-->>RZP: 200 OK
```

### 4.2 Seller Verification vs. Product Inspection Flow
- **Seller Verification:** `SellerProfile` / `BusinessAccount` submits `SellerDocument` → Moderator/Admin reviews → `SellerVerification` becomes `APPROVED`. This unlocks selling privileges, **not** product quality badges.
- **Product Inspection:** Seller submits `InspectionRequest` → Operations/Admin creates `InspectionAssignment` for an `Inspector` → Inspector completes `InspectionChecklist`, uploads `InspectionMedia`, records defects, and submits `InspectionResult` → Generates `ProductConditionReport` (`Grade A/B/C/D/Parts`) visible on the listing.

---

## 5. Docker & Environment Strategy

- **Local Development (`docker-compose.yml`):**
  - `db`: PostgreSQL 16 (exposed for **pgAdmin 4** connection)
  - `pgadmin`: pgAdmin 4 web UI
  - `redis`: Redis 7
  - `minio`: S3-compatible local object storage
  - `backend`: Django + DRF dev server
  - `celery_worker` & `celery_beat`: Async workers
  - `frontend`: Vite dev server
- **Secrets:** Managed strictly via `.env` (never committed to Git); `.env.example` documents all required keys.
