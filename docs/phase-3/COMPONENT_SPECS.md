# ReCommerce – Reusable UI Component Specifications

**Document ID:** REC-UX-002  
**Version:** 1.0  
**Phase:** Phase 3 – UI/UX and Design System

---

## 1. Core Marketplace Components

### 1.1 `ProductCard`
- **Props:** `product` (id, title, sellingPrice, originalPrice, conditionGrade, isInspected, isNegotiable, locationCity, primaryImage, sellerType, sellerVerified).
- **Layout:**
  - 4:3 image container with `object-cover`, top-left `ConditionGradeBadge`, top-right Wishlist heart button, bottom-left `Inspected` pill (only if `isInspected === true`).
  - Title (2-line clamp), Price in `₹` (`tabular-nums`) + strikethrough `originalPrice` & % savings if available.
  - Footer row: `locationCity` + `B2C Store` / `Individual` tag + `Verified Seller` icon (separate from inspection).
- **States:** Default, Hover (subtle lift + border highlight), Out-of-stock / Reserved overlay, Skeleton loading card.

### 1.2 `ConditionGradeBadge`
- Displays `Grade A` through `Parts` using the semantic tokens from `DESIGN_SYSTEM.md`.
- Includes an optional tooltip/popover explaining the category-specific grading criteria.

### 1.3 `ImageGallery`
- Main high-res viewer with zoom-on-hover + thumbnail strip below (horizontal scroll on mobile).
- Keyboard accessible (`ArrowLeft` / `ArrowRight`) with fallback placeholder on broken URLs.

### 1.4 `FilterSidebar` & `SearchAutocomplete`
- Debounced search bar (`300ms`) with category suggestions + recent searches.
- Collapsible facets: Category, Subcategory, Condition Grade (`A–Parts`), Price Range (`₹`), Inspection Verified toggle, Seller Type (`Individual` / `Business`), Location (Tamil Nadu districts/cities), and dynamic `CategoryAttribute` filters.
- Renders as a sticky sidebar on desktop and a slide-over drawer on mobile/tablet.

---

## 2. Transaction & Dashboard Components

### 2.1 `CheckoutStepper`
- 3-step indicator: `1. Delivery Address` → `2. Order & Coupon Review` → `3. Payment (Razorpay)`.
- Shows live stock reservation countdown banner once checkout is initiated.

### 2.2 `StatusTimeline`
- Vertical/horizontal step timeline used for **Order Tracking** (`Paid → Confirmed → Packed → Shipped → Delivered`) and **Inspection Progress** (`Requested → Assigned → Inspected → Report Published`).

### 2.3 `DataTable` & `KPICard`
- **`KPICard`:** Title, primary metric (`tabular-nums`), % trend delta, Lucide icon, and loading skeleton.
- **`DataTable`:** Server-side pagination, sortable column headers, search/filter bar, row action menu, and responsive horizontal scroll or card-stack fallback on mobile.

### 2.4 Form & Feedback Primitives
- **`FormField`:** Wraps React Hook Form `register` / `Controller` + Zod error message with `aria-invalid` and `aria-describedby`.
- **`EmptyState`:** Icon, clear heading, 1-line explanation, and primary CTA button (e.g., *"No listings yet — List your first item"*).
- **`LoadingSkeleton`:** Pulse-animated placeholders matching exact card/table/form dimensions.
- **`ConfirmModal` & `Toast`:** Accessible confirmation dialogs for destructive actions (delist product, cancel order, approve refund) and non-blocking success/error toasts.
