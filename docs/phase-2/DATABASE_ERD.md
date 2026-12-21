# ReCommerce – PostgreSQL Database ERD & Schema Design

**Document ID:** REC-ERD-001  
**Version:** 1.0  
**Database Engine:** PostgreSQL 16 (managed via pgAdmin 4)  
**ORM:** Django ORM

---

## 1. Global Schema Conventions

1. **Primary Keys:** `UUID` (`uuid4`) for all externally referenced or transactional entities (`User`, `Product`, `Order`, `Payment`, `Shipment`, `InspectionRequest`, etc.).
2. **Monetary Precision:** `Decimal(12, 2)` (stored as `NUMERIC(12, 2)` in PostgreSQL) for all currency amounts, paired with `currency` (`CHAR(3)`, default `'INR'`) for future international expansion. **Zero floating-point (`float`) columns.**
3. **Timestamps & Soft Deletes:** Every core table includes `created_at` and `updated_at` (`TIMESTAMPTZ`). Critical catalog/user entities support `is_active` / `deleted_at` soft-deletion rather than destructive cascades.
4. **Order Snapshots:** `OrderItem` and `OrderAddress` copy product title, SKU, condition grade, seller name, GST rate, unit price, and full address text at checkout time.

---

## 2. Domain 1 & 2: Authentication, Sellers & Businesses

```mermaid
erDiagram
    User ||--|| UserProfile : has
    User ||--o{ UserAddress : has
    User ||--o{ UserVerification : verifies
    User ||--o{ UserRole : assigned
    Role ||--o{ UserRole : grants
    Role ||--o{ RolePermission : includes
    Permission ||--o{ RolePermission : mapped

    User ||--o| SellerProfile : becomes
    SellerProfile ||--o{ SellerDocument : uploads
    SellerProfile ||--o{ SellerVerification : tracks
    SellerProfile ||--o{ SellerSubscription : subscribes
    SellerProfile ||--o| SellerStore : owns

    BusinessAccount ||--o{ BusinessMember : employs
    User ||--o{ BusinessMember : belongs_to
    BusinessAccount ||--|| SellerProfile : linked_to
```

### Key Tables & Constraints
- **`User`**: `id (UUID PK)`, `email (UNIQUE, indexed)`, `phone (UNIQUE, indexed)`, `password`, `is_active`, `is_staff`, `is_superuser`, `date_joined`.
- **`UserProfile`**: `user_id (FK -> User, ON DELETE CASCADE)`, `full_name`, `avatar_key`, `preferred_language`, `date_of_birth`.
- **`UserAddress`**: `id (UUID PK)`, `user_id (FK -> User)`, `label`, `recipient_name`, `phone`, `line1`, `line2`, `city`, `district`, `state (default Tamil Nadu)`, `postal_code (indexed)`, `country (default IN)`, `is_default`.
- **`Role` / `Permission` / `UserRole` / `RolePermission`**: Normalized RBAC tables with `(user_id, role_id)` and `(role_id, permission_id)` unique constraints.
- **`UserVerification`**: `id (UUID PK)`, `user_id (FK)`, `type (EMAIL|MOBILE|IDENTITY)`, `status (PENDING|VERIFIED|REJECTED)`, `verified_at`.
- **`BusinessAccount`**: `id (UUID PK)`, `owner_id (FK -> User)`, `legal_name`, `gstin (UNIQUE nullable)`, `pan`, `business_type (RESELLER|REFURBISHER|RETAILER)`, `status`.
- **`BusinessMember`**: `id (UUID PK)`, `business_id (FK)`, `user_id (FK)`, `role_title`, `permissions_json (JSONB)`, `is_active`. Unique `(business_id, user_id)`.
- **`SellerProfile`**: `id (UUID PK)`, `user_id (FK nullable)`, `business_id (FK nullable)`, `seller_type (INDIVIDUAL|BUSINESS)`, `verification_status`, `rating_avg`, `total_sales`. Check constraint: exactly one of `user_id` (C2C) or `business_id` (B2C) is primary owner.
- **`SellerStore`**: `id (UUID PK)`, `seller_id (FK)`, `store_name`, `slug (UNIQUE)`, `logo_key`, `banner_key`, `description`, `city`, `state`.
- **`SellerDocument` / `SellerVerification` / `SellerSubscription`**: S3 keys for KYC/GST docs, reviewer audit fields, subscription plan & billing period.

---

## 3. Domain 3 & 4: Catalog & Inventory

```mermaid
erDiagram
    Category ||--o{ Category : parent_of
    Category ||--o{ CategoryAttribute : defines
    Category ||--o{ Product : classifies
    Brand ||--o{ Product : brands
    SellerProfile ||--o{ Product : lists

    Product ||--o{ ProductVariant : has
    Product ||--o{ ProductAttribute : has_values
    CategoryAttribute ||--o{ ProductAttribute : typed_by
    Product ||--o{ ProductImage : has
    Product ||--o{ ProductConditionReport : graded_by
    ProductCondition ||--o{ ProductConditionReport : uses
    Product ||--o{ ProductStatusHistory : logs
    Product ||--o{ ProductFavorite : favorited

    Product ||--o{ Inventory : stocked_in
    ProductVariant ||--o| Inventory : stocked_in
    Inventory ||--o{ InventoryMovement : records
```

### Key Tables & Constraints
- **`Category`**: `id (UUID PK)`, `parent_id (self FK nullable)`, `name`, `slug (UNIQUE)`, `is_restricted (BOOL)`, `is_prohibited (BOOL)`, `return_window_days (INT)`, `commission_rate (DECIMAL 5,2)`.
- **`CategoryAttribute`**: `id (UUID PK)`, `category_id (FK)`, `name`, `code`, `data_type (TEXT|NUMBER|BOOLEAN|SELECT)`, `options_json (JSONB)`, `is_required`, `is_filterable`.
- **`Product`**: `id (UUID PK)`, `seller_id (FK)`, `category_id (FK)`, `brand_id (FK nullable)`, `title`, `slug (UNIQUE)`, `model_name`, `description`, `condition_grade (A|B|C|D|PARTS)`, `age_months`, `original_price (DECIMAL 12,2 nullable)`, `selling_price (DECIMAL 12,2)`, `is_negotiable`, `location_city`, `location_state`, `postal_code`, `delivery_options_json (JSONB)`, `inspection_available (BOOL)`, `is_inspected (BOOL)`, `warranty_info`, `return_policy`, `status (DRAFT|PENDING|ACTIVE|RESERVED|SOLD|REJECTED|DELISTED)`. Indexes on `(status, category_id)`, `(selling_price)`, `(condition_grade)`, `(postal_code)`.
- **`ProductAttribute`**: `id (UUID PK)`, `product_id (FK)`, `attribute_id (FK -> CategoryAttribute)`, `value_text`, `value_number`, `value_boolean`. Unique `(product_id, attribute_id)`.
- **`ProductImage`**: `id (UUID PK)`, `product_id (FK)`, `image_key (S3)`, `sort_order`, `is_primary`.
- **`Inventory`**: `id (UUID PK)`, `product_id (FK)`, `variant_id (FK nullable)`, `available_qty (INT >= 0)`, `reserved_qty (INT >= 0)`, `sold_qty (INT >= 0)`. Check constraints prevent negative quantities.
- **`InventoryMovement`**: `id (UUID PK)`, `inventory_id (FK)`, `movement_type (INIT|RESERVE|RELEASE|COMMIT|RETURN|ADJUST)`, `quantity_delta`, `reference_type`, `reference_id (UUID)`, `created_at`.

---

## 4. Domain 5, 6 & 7: Shopping, Orders & Payments

```mermaid
erDiagram
    User ||--|| Cart : owns
    Cart ||--o{ CartItem : contains
    Product ||--o{ CartItem : added_to
    User ||--o{ Wishlist : owns
    Wishlist ||--o{ WishlistItem : contains
    Coupon ||--o{ CouponRedemption : redeemed_in

    User ||--o{ Order : places
    Order ||--o{ OrderItem : contains
    Order ||--o{ OrderAddress : snapshots
    Order ||--o{ OrderStatusHistory : tracks

    Order ||--o{ Payment : paid_by
    Payment ||--o{ PaymentTransaction : logs
    Order ||--o{ Refund : refunded_via
    OrderItem ||--|| Commission : calculates
    SellerProfile ||--o{ SellerSettlement : settles
    SellerSettlement ||--o{ PayoutTransaction : pays_out
    Order ||--o{ Invoice : generates
```

### Key Tables & Constraints
- **`Order`**: `id (UUID PK)`, `order_number (UNIQUE)`, `buyer_id (FK -> User)`, `coupon_id (FK nullable)`, `subtotal_amount`, `discount_amount`, `shipping_amount`, `tax_amount`, `total_amount`, `currency`, `status`, `created_at`.
- **`OrderItem`**: `id (UUID PK)`, `order_id (FK)`, `product_id (FK, ON DELETE PROTECT)`, `variant_id (FK nullable)`, `seller_id (FK, ON DELETE PROTECT)`, `product_title_snapshot`, `condition_grade_snapshot`, `seller_name_snapshot`, `quantity`, `unit_price`, `total_price`, `item_status`.
- **`OrderAddress`**: `id (UUID PK)`, `order_id (FK)`, `address_type (SHIPPING|BILLING)`, `recipient_name`, `phone`, `full_address_snapshot (JSONB)`.
- **`Payment`**: `id (UUID PK)`, `order_id (FK)`, `gateway (RAZORPAY)`, `gateway_order_id (UNIQUE)`, `idempotency_key (UNIQUE)`, `amount`, `currency`, `status (PENDING|AUTHORIZED|CAPTURED|FAILED|REFUNDED)`.
- **`PaymentTransaction`**: `id (UUID PK)`, `payment_id (FK)`, `gateway_payment_id (UNIQUE nullable)`, `event_type`, `raw_payload (JSONB)`, `signature_verified (BOOL)`, `created_at`.
- **`Commission`**: `id (UUID PK)`, `order_item_id (FK)`, `gross_amount`, `commission_rate`, `commission_amount`, `tax_on_commission`, `net_seller_amount`.
- **`SellerSettlement` & `PayoutTransaction`**: Tracks settlement batches, deductions, refund adjustments, net payout, and bank/UPI transfer reference.
- **`Invoice`**: `id (UUID PK)`, `order_id (FK)`, `invoice_number (UNIQUE)`, `pdf_s3_key`, `issued_at`.

---

## 5. Domain 8 & 9: Inspection & Logistics

```mermaid
erDiagram
    Product ||--o{ InspectionRequest : requests
    InspectionRequest ||--o| InspectionAssignment : assigns
    Inspector ||--o{ InspectionAssignment : executes
    InspectionAssignment ||--o| InspectionResult : produces
    InspectionChecklist ||--o{ InspectionResult : templates
    InspectionResult ||--o{ InspectionMedia : attaches

    Order ||--o{ Shipment : fulfilled_by
    DeliveryPartner ||--o{ Shipment : carries
    Shipment ||--o{ ShipmentItem : includes
    OrderItem ||--o{ ShipmentItem : shipped_in
    Shipment ||--o{ TrackingEvent : emits
    Order ||--o{ PickupRequest : schedules
```

### Key Tables & Constraints
- **`InspectionRequest`**: `id (UUID PK)`, `product_id (FK)`, `seller_id (FK)`, `status (REQUESTED|SCHEDULED|IN_PROGRESS|COMPLETED|CANCELLED)`, `fee_amount`, `scheduled_at`.
- **`Inspector`**: `id (UUID PK)`, `user_id (FK -> User)`, `employee_code (UNIQUE)`, `service_pincodes (JSONB)`, `is_active`.
- **`InspectionChecklist`**: `id (UUID PK)`, `category_id (FK)`, `checklist_schema (JSONB)`.
- **`InspectionResult`**: `id (UUID PK)`, `assignment_id (FK)`, `checklist_answers (JSONB)`, `defects_found (JSONB)`, `recommended_grade (A|B|C|D|PARTS)`, `summary_notes`, `submitted_at`.
- **`InspectionMedia`**: `id (UUID PK)`, `result_id (FK)`, `media_key (S3)`, `media_type`, `caption`.
- **`Shipment` / `ShipmentItem` / `DeliveryPartner` / `TrackingEvent` / `PickupRequest`**: Tracks carrier AWB, pickup scheduling, multi-item split shipments, and timestamped tracking events.

---

## 6. Domain 10, 11 & 12: Communication, Trust & Safety, Administration

```mermaid
erDiagram
    User ||--o{ Notification : receives
    User ||--|| NotificationPreference : configures
    Conversation ||--o{ Message : contains
    User ||--o{ SupportTicket : opens
    SupportTicket ||--o{ SupportMessage : has

    OrderItem ||--o{ Review : reviewed_in
    Order ||--o{ SellerReview : rates
    Order ||--o{ Dispute : raises
    Dispute ||--o{ DisputeMessage : discusses
    Product ||--o{ FraudReport : flagged_by
    User ||--o{ ModerationAction : performed_by

    User ||--o{ AdminAuditLog : actor
```

### Key Tables & Constraints
- **`Notification` & `NotificationPreference`**: In-app/Email/SMS delivery status and user opt-in preferences.
- **`Conversation` & `Message`**: Buyer-seller product inquiry threads.
- **`SupportTicket` & `SupportMessage`**: Ticket status (`OPEN|IN_PROGRESS|ESCALATED|RESOLVED|CLOSED`), priority, assigned support staff.
- **`Review` & `SellerReview`**: Verified-purchase constraint (`order_item_id` must belong to `reviewer_id` and be `DELIVERED`).
- **`Dispute` & `DisputeMessage`**: Linked to `Order`/`OrderItem`, reason, evidence keys, resolution outcome.
- **`FraudReport` & `ModerationAction`**: Immutable log of listing/user reports and moderator decisions.
- **`PlatformSetting`**: Key-value typed configuration (`commission_defaults`, `inspection_fee`, `return_window_default`, `otp_expiry_seconds`).
- **`AdminAuditLog`**: `id (UUID PK)`, `actor_id (FK)`, `action`, `target_model`, `target_id`, `before_state (JSONB)`, `after_state (JSONB)`, `ip_address`, `created_at` (append-only).
- **`PromotionalCampaign` / `Banner` / `SalesReport`**: Campaign dates, banner placements, and pre-aggregated daily/monthly GMV & commission snapshots.
