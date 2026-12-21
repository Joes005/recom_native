# ReCommerce – Business Requirement Document (BRD)

**Document ID:** REC-BRD-001  
**Version:** 1.0  
**Status:** Draft for Review  
**Launch Market:** Tamil Nadu, India (Phase 1) → Pan-India (Phase 2) → International (Phase 3)

---

## 1. Executive Summary & Vision

**ReCommerce** is a hybrid **C2C (Consumer-to-Consumer) + B2C (Business-to-Consumer)** multi-vendor marketplace ecosystem for buying, selling, exchanging, and discovering pre-owned and refurbished products.

Unlike basic classifieds or second-hand listing boards, ReCommerce operates as a full-lifecycle managed marketplace featuring:
- Dual-layer trust (independent **Seller Verification** and **Product Inspection/Grading**).
- End-to-end **e-commerce transactions** (inventory reservation, Razorpay payments, escrow-style settlement, commission calculation, GST-compliant invoicing).
- **Logistics coordination** (pickup, delivery tracking, returns).
- **Multi-role operations** (Operations, Support, Moderation, Finance, Inspection, Admin, Super Admin).

The primary business objective is to build a sustainable, trusted, revenue-generating technology platform that captures value across every stage of the pre-owned product lifecycle.

---

## 2. Market Scope & Rollout Strategy

| Phase | Geography | Focus | Localization / Regulatory Scope |
| :--- | :--- | :--- | :--- |
| **Phase 1 (Launch)** | Tamil Nadu, India (Chennai, Coimbatore, Madurai, Tiruchirappalli, Salem, Tier-2/3 hubs) | High-density categories (Mobiles, Laptops, Electronics, Home Appliances, Furniture), local pickup/delivery, Razorpay INR payments | INR currency, Indian mobile OTP (+91), Tamil Nadu PIN code serviceability, GST/PAN/Aadhaar/Udyam verification |
| **Phase 2 (Expansion)** | Pan-India | Multi-state logistics partners, inter-state GST (IGST vs CGST/SGST), regional language readiness | Multi-hub warehouse/inspection centers, national courier integrations |
| **Phase 3 (Global)** | International Markets | Multi-currency, cross-border tax/compliance, localized payment gateways | Configurable currency/tax/locale architecture built into core from Day 1 |

---

## 3. Hybrid Business Model (C2C + B2C)

A single user account can act as **both Buyer and Seller**, with role capabilities unlocked via onboarding and verification.

### 3.1 C2C – Consumer to Consumer
- **Target:** Individuals selling personal pre-owned items.
- **Capabilities:**
  - Lightweight seller onboarding with identity verification (mobile, email, government ID).
  - Create product listings with photos, condition grade, and optional negotiable pricing.
  - Request optional third-party product inspection to boost buyer trust.
  - Manage orders, coordinate pickups, handle returns, and track earnings/payouts.

### 3.2 B2C – Business to Consumer
- **Target:** Registered retailers, professional resellers, and refurbishing businesses.
- **Capabilities:**
  - Create branded **Seller Stores** with business verification (GSTIN, PAN, business registration documents).
  - Multi-employee access via **BusinessAccount** and **BusinessMember** with granular employee permissions (e.g., inventory manager, order dispatcher, finance viewer).
  - Bulk inventory management, multi-variant/SKU support, warranty tagging, and business sales analytics.
  - Access to paid **Seller Subscriptions** and **Promotional/Featured Listings**.

---

## 4. Revenue & Monetization Model

ReCommerce generates revenue through five core streams (all rates configurable in `PlatformSetting` / `Commission` rules, never hardcoded):

1. **Transaction Commissions:** Percentage/tiered commission deducted from gross order value per category and seller tier (C2C vs B2C).
2. **Seller Subscriptions:** Recurring monthly/annual plans for B2C sellers offering lower commission rates, higher listing quotas, bulk tools, and advanced analytics.
3. **Featured & Promotional Listings:** Paid visibility boosts (category top placement, homepage banners, sponsored search results).
4. **Inspection & Verification Services:** Paid product inspection fees (charged to seller or buyer depending on campaign/category) for certified condition grading.
5. **Value-Added Logistics & Service Fees:** Convenience/platform fees or logistics margin on managed pickup and delivery.

---

## 5. Stakeholders & User Personas

| Role | Description | Primary Goals |
| :--- | :--- | :--- |
| **Guest** | Unauthenticated visitor | Browse catalog, search, filter, view product & public seller profiles, register/login |
| **Customer (Buyer)** | Registered consumer | Discover products, compare, wishlist, cart, checkout, pay, track shipments, request returns, review, raise tickets |
| **Individual Seller (C2C)** | Verified individual | List used items, manage inventory/prices, fulfill orders, request inspections, receive payouts |
| **Business Seller (B2C)** | Registered business & employees | Operate branded store, manage team permissions, bulk inventory, subscriptions, promotions, analytics |
| **Inspector** | Field / hub verification specialist | Execute category-specific inspection checklists, upload evidence photos, record defects, assign grades |
| **Operations Staff** | Logistics & fulfillment coordinator | Manage order processing, pickup requests, delivery partner coordination, shipment status updates |
| **Customer Support** | Support & dispute agent | Handle support tickets, mediate buyer-seller issues, escalate disputes, log resolutions |
| **Finance Staff** | Accounting & settlement officer | Reconcile Razorpay transactions, process refunds, approve seller settlements, audit commissions |
| **Moderator** | Trust & safety reviewer | Approve/reject product listings, enforce prohibited-item rules, act on fraud reports |
| **Admin** | Platform operations manager | Manage users, sellers, categories, inspections, orders, promotions, and operational reports |
| **Super Admin** | Platform owner / governance | Manage admins, RBAC roles/permissions, global platform settings, sensitive financial controls, audit logs |

---

## 6. Core Business Rules & Governance Policies

### 6.1 Separation of Verification Layers
- **Seller Verification ≠ Product Verification:** Verifying a seller's identity or business documents confirms *who* is selling, not *what* they are selling. Product authenticity and physical quality are established independently via **Product Inspection** and **Moderation**.

### 6.2 Product Condition Grading Standard
Every product must carry an explicit condition grade (with category-specific criteria):
- **Grade A (Excellent):** Minimal to no signs of use; 100% functional.
- **Grade B (Good):** Minor cosmetic wear; 100% functional.
- **Grade C (Fair):** Visible wear/scratches; fully functional or minor non-critical flaw disclosed.
- **Grade D (Significant Defects):** Major cosmetic or functional defects explicitly disclosed in listing and inspection report.
- **Grade Parts (For Parts / Repair):** Non-functional or salvaged units; permitted only in eligible categories.

### 6.3 Prohibited & Restricted Items
- Categories and listings must enforce prohibited/restricted controls (e.g., counterfeit goods, stolen electronics/IMEI-blocked devices, hazardous materials, regulated weapons/medicines).
- Moderators can reject, delist, or suspend listings and accounts with mandatory audit trails.

### 6.4 Financial & Payment Integrity
- All monetary values must be stored and calculated using **decimal-safe types or integer minor units (paise)**—never floating-point arithmetic.
- **Never trust frontend payment confirmation.** Order payment state transitions occur **only** after server-side Razorpay signature verification and/or verified webhook events.
- **Idempotency:** All payment, refund, and settlement operations must be idempotent to prevent duplicate charges or payouts.
- **Historical Snapshots:** Orders must snapshot product details, price, seller info, and shipping/billing addresses at purchase time so later catalog or profile edits never mutate historical records.

### 6.5 Single-Stock & Concurrency Protection
- Pre-owned C2C items typically have `quantity = 1`. Checkout must use **database transactions with row-level locking** (`SELECT FOR UPDATE`) and inventory reservation to prevent overselling or duplicate purchases.

---

## 7. Key Performance Indicators (KPIs)

- **Marketplace Growth:** Monthly Active Buyers (MAB), Active C2C/B2C Sellers, Verified Listings Count.
- **Transaction Health:** Gross Merchandise Value (GMV), Net Take Rate (Commission + Fees / GMV), Checkout Conversion Rate.
- **Trust & Quality:** Inspection Attachment Rate (% of eligible listings inspected), Listing Rejection Rate, Return & Dispute Rate (< 3% target).
- **Operational SLAs:** Moderation turnaround time, Inspection completion SLA, Order dispatch SLA, Settlement payout SLA.

---

## 8. Business Risks & Mitigations

| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| Fraudulent / counterfeit listings | Loss of buyer trust, chargebacks | Two-layer verification, mandatory moderation queue, fraud reporting, IMEI/serial checks for electronics |
| Overselling single-quantity items | Order cancellations, poor UX | Atomic DB transactions, inventory reservation during checkout, `SELECT FOR UPDATE` locking |
| Payment webhook spoofing / double charge | Financial loss | HMAC-SHA256 Razorpay webhook signature verification, idempotency keys, server-only state transitions |
| Seller non-dispatch or buyer return abuse | Disputes, financial leakage | Escrow-style settlement hold until delivery + return window expiry; photo evidence on pickup/inspection |
| Scope creep / premature scaling | Delayed Tamil Nadu launch | Phased execution (16 phases), modular Django + React architecture, strict MVP-to-production discipline |
