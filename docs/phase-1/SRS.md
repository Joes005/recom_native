# ReCommerce – Software Requirements Specification (SRS)

**Document ID:** REC-SRS-001  
**Version:** 1.0  
**Status:** Draft for Review  
**Base API Prefix:** `/api/v1/`

---

## 1. System Overview & Application Ecosystem

ReCommerce is a modular web platform (with future mobile app readiness via RESTful APIs) exposing **10 role-scoped user experiences** built over a unified React + Vite frontend and Django REST Framework backend.

### 1.1 Interface Architecture (Shared & Role-Scoped)
To avoid duplicate portals, the frontend separates into four logical shells with role-based route guards:
1. **Public Storefront:** Public Marketplace (home, search, category browse, product detail, seller profile, comparison).
2. **Buyer Workspace:** Buyer Dashboard (profile, addresses, wishlist, cart, checkout, orders, tracking, returns, reviews, tickets).
3. **Seller Workspace (Unified C2C + B2C):**
   - Individual Seller Dashboard (listings, orders, returns, earnings, payouts, inspection requests).
   - Business Seller Dashboard (extends Seller Dashboard with store branding, employee/permission management, bulk inventory, subscriptions, promotions, business analytics).
4. **Internal Operations & Governance Console (Unified Admin Shell with RBAC):**
   - Inspection & Verification Portal (Inspector)
   - Operations Dashboard (Operations Staff)
   - Customer Support Dashboard (Customer Support)
   - Finance Dashboard (Finance Staff)
   - Moderation Queue (Moderator)
   - Admin Dashboard (Admin)
   - Super Admin Dashboard (Super Admin)

---

## 2. Technology Stack & Constraints

| Layer | Mandated Technologies |
| :--- | :--- |
| **Frontend** | React.js, Vite, JavaScript / JSX, Tailwind CSS, React Router, Axios, React Hook Form, Zod, Lucide React, Recharts |
| **Backend** | Python, Django, Django REST Framework, Simple JWT (with refresh rotation), Django ORM, Django Filter, Pillow, Celery |
| **Database** | PostgreSQL (primary engine), pgAdmin 4 (administration & query management) |
| **Cache & Async** | Redis (caching, Celery broker/result backend, rate-limiting) |
| **Object Storage** | S3-compatible storage (product images, inspection media, seller/business documents, invoices) |
| **Payments** | Razorpay (INR payments, order creation, signature & webhook verification, refunds) |
| **Notifications** | Email (SMTP/API) & SMS (OTP & transactional alerts) |
| **DevOps & VCS** | Docker, Docker Compose, Git & GitHub |

---

## 3. User Roles & Granular RBAC Matrix

Backend enforces **both role-level and object-level permissions** on every endpoint. Frontend route guards are purely UX conveniences and are never trusted for security.

| Role | Core Permissions | Object-Level Constraints |
| :--- | :--- | :--- |
| **Guest** | Browse catalog, search, view product/seller public pages, register, login | Read-only public data |
| **Customer** | Manage own profile/addresses, wishlist, cart, checkout, pay, track orders, request returns, review purchased items, open tickets, report listings | Scoped strictly to `user == request.user` |
| **Individual Seller** | Seller onboarding, KYC upload, CRUD own products, manage own orders/returns, request inspections, view own earnings/payouts | Scoped to `product.seller == request.user.seller_profile` |
| **Business Seller** | Create/manage BusinessAccount & SellerStore, upload business docs, invite/manage BusinessMembers & permissions, bulk inventory, subscriptions, promotions, analytics | Scoped to `business_account` membership & assigned `BusinessMember` permissions |
| **Inspector** | View assigned inspections, run category checklists, upload evidence media, record defects, assign grades, submit reports | Scoped to `inspection_assignment.inspector == request.user.inspector` |
| **Operations Staff** | View/manage fulfillment queue, assign delivery partners, create pickup requests, update shipment & tracking events | Operational scope; cannot alter financial settlements |
| **Customer Support** | View/respond to tickets, view order/user context, escalate disputes, record resolutions | Cannot issue direct refunds above policy or alter RBAC |
| **Finance Staff** | View payment transactions, reconcile Razorpay records, approve/process refunds, manage seller settlements & payouts, commission reports | Financial scope; all actions audit-logged |
| **Moderator** | Review pending/reported listings, approve/reject products, suspend listings, log moderation actions | Cannot alter platform settings or financial ledgers |
| **Admin** | Manage users, sellers, businesses, categories, products, inspections, orders, promotions, reports, operational permissions | Cannot modify Super Admin accounts or core security/audit logs |
| **Super Admin** | Full governance: manage admins, roles/permissions, `PlatformSetting`, sensitive financial configs, view `AdminAuditLog` | Unrestricted with mandatory immutable audit logging |

---

## 4. Functional Requirements

### FR-1: Authentication & User Management (`/api/v1/auth/`, `/api/v1/users/`)
- **FR-1.1:** Registration & login via email/mobile + password with secure password hashing (Argon2/PBKDF2).
- **FR-1.2:** OTP verification for mobile and email with Redis-backed rate limiting.
- **FR-1.3:** JWT access + refresh tokens with **refresh token rotation** and blacklisting on logout.
- **FR-1.4:** Single account supports both buyer and seller profiles (`User`, `UserProfile`, `UserAddress`, `UserVerification`).
- **FR-1.5:** Multi-address management (shipping/billing, default address, Tamil Nadu PIN code validation).

### FR-2: Seller & Business Management (`/api/v1/sellers/`, `/api/v1/businesses/`)
- **FR-2.1:** Individual seller registration, KYC document upload to S3 (private bucket / signed URL access), and verification workflow (`SellerProfile`, `SellerDocument`, `SellerVerification`).
- **FR-2.2:** Business seller onboarding (`BusinessAccount`, `SellerStore`) with GSTIN/PAN/registration document verification.
- **FR-2.3:** Multi-employee management (`BusinessMember`) with role/permission assignment within the business.
- **FR-2.4:** Seller subscriptions (`SellerSubscription`) and public seller storefront pages.

### FR-3: Category & Dynamic Attribute Engine (`/api/v1/categories/`)
- **FR-3.1:** Unlimited hierarchical categories & subcategories seeded with the 15 initial categories (Electronics, Mobiles & Tablets, Computers & Laptops, Gaming, Home Appliances, Furniture, Fashion, Books & Education, Sports & Fitness, Photography, Automotive Accessories, Musical Instruments, Office Equipment, Home & Living, Other).
- **FR-3.2:** Configurable category-specific attributes (`CategoryAttribute`: e.g., RAM, Storage, Battery Health for Mobiles; Material, Dimensions, Age for Furniture) supporting text, number, boolean, and select/enum types.
- **FR-3.3:** Prohibited & restricted category/keyword flags enforced at listing creation and moderation.

### FR-4: Product & Inventory Management (`/api/v1/products/`, `/api/v1/inventory/`)
- **FR-4.1:** Product creation/editing with category, subcategory, brand, model, description, dynamic `ProductAttribute` values, condition grade (`A`, `B`, `C`, `D`, `Parts`), age, original price, selling price, negotiable flag, quantity, location, delivery options, warranty, return policy, and `ProductImage` uploads.
- **FR-4.2:** Listing lifecycle & status history (`ProductStatusHistory`: Draft → Pending Moderation → Approved/Active → Reserved → Sold / Delisted / Rejected).
- **FR-4.3:** Optional `ProductVariant` for B2C multi-variant items.
- **FR-4.4:** `Inventory` and `InventoryMovement` tracking for stock reservations, deductions, and restocks on cancellation/return.

### FR-5: Verification & Inspection System (`/api/v1/inspections/`)
- **FR-5.1:** Sellers can request optional product inspection (`InspectionRequest`).
- **FR-5.2:** Admin/Operations assigns an `Inspector` (`InspectionAssignment`).
- **FR-5.3:** Inspector executes category-specific `InspectionChecklist`, uploads `InspectionMedia` (evidence photos), logs defects, and submits `InspectionResult` with final `ProductConditionReport` grade.
- **FR-5.4:** Inspection badge and report summary displayed on product detail page without conflating seller verification with product inspection.

### FR-6: Buyer Marketplace & Discovery
- **FR-6.1:** Responsive homepage with banners, featured campaigns, category navigation, and curated sections.
- **FR-6.2:** Search with autocomplete, multi-facet filtering (category, price range, condition grade, location, inspection verified, seller type), and sorting (relevance, price, newest).
- **FR-6.3:** Product detail page with image gallery, dynamic specs, condition grade explanation, inspection badge, seller profile summary, and Q&A/messaging.
- **FR-6.4:** Side-by-side product comparison, `Wishlist` (`/api/v1/wishlist/`), and `ProductFavorite`.

### FR-7: Shopping Cart, Coupons & Checkout (`/api/v1/cart/`, `/api/v1/checkout/`)
- **FR-7.1:** Persistent `Cart` and `CartItem` supporting multi-seller carts with stock validation.
- **FR-7.2:** `Coupon` validation and `CouponRedemption` tracking (percentage/flat, min order value, category/usage limits).
- **FR-7.3:** Atomic checkout: validates stock, locks inventory rows (`SELECT FOR UPDATE`), creates `InventoryMovement` reservation, snapshots addresses/items/prices/sellers into `Order`, `OrderItem`, and `OrderAddress`, and initiates Razorpay order.

### FR-8: Payments, Commissions, Settlements & Invoicing (`/api/v1/payments/`, `/api/v1/refunds/`, `/api/v1/commissions/`, `/api/v1/settlements/`)
- **FR-8.1:** Razorpay integration with server-side order creation, signature verification, and HMAC-verified webhook endpoint.
- **FR-8.2:** Idempotent `Payment` and `PaymentTransaction` records; never trust client-supplied payment success.
- **FR-8.3:** Automatic `Commission` calculation per order item using decimal/minor-unit math.
- **FR-8.4:** `SellerSettlement` & `PayoutTransaction` tracking gross sales, commission, deductions, refund adjustments, and net eligible payout.
- **FR-8.5:** Automated GST-compliant `Invoice` generation (PDF stored in S3).

### FR-9: Orders & Logistics (`/api/v1/orders/`, `/api/v1/shipments/`)
- **FR-9.1:** Strict state-machine `OrderStatusHistory` transitions (Pending Payment → Paid → Confirmed → Packed → Shipped → Out for Delivery → Delivered → Completed / Cancelled / Returned).
- **FR-9.2:** `PickupRequest`, `DeliveryPartner`, `Shipment`, `ShipmentItem`, and `TrackingEvent` management by Operations Staff and Sellers.

### FR-10: Returns, Refunds, Reviews & Disputes (`/api/v1/refunds/`, `/api/v1/reviews/`, `/api/v1/disputes/`)
- **FR-10.1:** Eligible return requests within category return window, triggering reverse pickup and `Refund` workflow via Razorpay.
- **FR-10.2:** Verified-purchase `Review` and `SellerReview` ratings.
- **FR-10.3:** `Dispute` and `DisputeMessage` escalation workflow between Buyer, Seller, and Support/Admin.

### FR-11: Communication, Support & Notifications (`/api/v1/support/`, `/api/v1/notifications/`)
- **FR-11.1:** Buyer-seller `Conversation` and `Message` threads.
- **FR-11.2:** `SupportTicket` and `SupportMessage` system for Customer Support.
- **FR-11.3:** Multi-channel `Notification` (in-app, email, SMS via Celery) with `NotificationPreference`.

### FR-12: Administration, Moderation & Governance (`/api/v1/admin/`)
- **FR-12.1:** `FraudReport` & `ModerationAction` workflows.
- **FR-12.2:** `PromotionalCampaign`, `Banner`, `PlatformSetting`, and `SalesReport`.
- **FR-12.3:** Immutable `AdminAuditLog` recording actor, action, target, before/after state, IP, and timestamp for all sensitive operations.

---

## 5. Non-Functional Requirements

- **NFR-1 Security:** HTTPS in production, Argon2/PBKDF2 passwords, JWT rotation, RBAC + object-level checks, OTP & API rate limiting, strict file upload validation (MIME/size/extension), private S3 signed URLs for KYC/invoices, XSS/CSRF/SQLi protection, secrets in environment variables.
- **NFR-2 Financial Accuracy:** Zero floating-point math; `Decimal(12, 2)` or integer paise across DB, API, and UI calculations.
- **NFR-3 Performance:** Indexed PostgreSQL queries, `select_related`/`prefetch_related` to eliminate N+1 queries, Redis caching for categories/homepage/search, paginated API responses.
- **NFR-4 Reliability & Concurrency:** ACID transactions for checkout/payments/refunds; idempotency keys on payment/webhook/payout endpoints; Celery retries for async notifications.
- **NFR-5 API Standards:** Versioned `/api/v1/`, consistent JSON response/error envelope, OpenAPI (Swagger/Redoc) documentation, proper HTTP status codes.
- **NFR-6 UX & Accessibility:** Responsive (desktop, tablet, mobile), loading skeletons, meaningful empty/error states, WCAG-friendly form labels and focus states.
- **NFR-7 Scalability & Localization:** UUID primary keys on transactional/public entities; currency, tax, and locale fields designed for Tamil Nadu → Pan-India → International expansion.

---

## 6. Verification & Testing Requirements

- **Backend:** Django `TestCase` / DRF `APITestCase` covering unit logic, API integration, RBAC/object-level permissions, DB constraints, payment webhooks, and order state transitions.
- **Frontend:** Component tests, Zod/RHF form validation tests, API service integration tests, and buyer/seller workflow tests.
- **Critical Business Test Suite (Mandatory before Phase sign-off):**
  1. Concurrent single-stock purchase prevention (only 1 succeeds).
  2. Duplicate payment / webhook replay idempotency.
  3. Seller cross-tenant authorization denial.
  4. Product moderation gate (unapproved products hidden from marketplace).
  5. Refund & commission recalculation accuracy.
  6. Seller settlement eligibility & deduction math.
  7. Invalid order status transition rejection.
  8. Inspector assignment & permission enforcement.

---

## 7. Requirements Traceability Matrix

| Master Prompt Section | SRS Coverage |
| :--- | :--- |
| §1–2 Overview & Hybrid Model | BRD §1–3, SRS §1 |
| §3 Tech Stack | SRS §2 |
| §4–5 Ecosystem & 11 Roles | SRS §1.1, §3 |
| §6–7 Categories, Products, Grading | SRS FR-3, FR-4 |
| §8 Verification & Inspection | BRD §6.1, SRS FR-5 |
| §9 Buyer Features | SRS FR-6, FR-7, FR-10, FR-11 |
| §10 Seller Features | SRS FR-2, FR-4, FR-8, FR-9 |
| §11 E-Commerce & Transactions | BRD §6.4–6.5, SRS FR-7, FR-8, FR-9 |
| §12 Administration System | SRS FR-12 |
| §13–15 DB, API & Frontend Arch | SRS §1.1, §2, §4, §5 |
| §16–18 UI/UX, Security & Testing | SRS §5, §6 |
