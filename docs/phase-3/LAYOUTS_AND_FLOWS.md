# ReCommerce – Layout Shells & Responsive Flows

**Document ID:** REC-UX-003  
**Version:** 1.0  
**Phase:** Phase 3 – UI/UX and Design System

---

## 1. Four Role-Scoped Layout Shells

Instead of building 10 disconnected apps, the frontend uses **4 shared layout shells** controlled by `ProtectedRoute` and `RoleGuard`:

| Layout Shell | Interfaces Served | Navigation Pattern |
| :--- | :--- | :--- |
| **`PublicLayout`** | Public Marketplace (Home, Search, Category, Product Detail, Compare, Seller Storefront) | Sticky top header (Logo, Category mega-menu, Search bar, Location selector, Cart/Wishlist icons, Account/Sell CTA) + Footer |
| **`BuyerLayout`** | Buyer Dashboard (Profile, Addresses, Orders, Returns, Reviews, Support Tickets, Notifications) | Top bar + Left sidebar (collapses to bottom/drawer nav on mobile) |
| **`SellerLayout`** | Individual Seller (C2C) & Business Seller (B2C) Dashboards | Top bar (with Store/Account switcher & "Switch to Buyer View") + Left sidebar; B2C unlocks Team, Bulk Inventory, Subscriptions & Analytics tabs |
| **`OpsAdminLayout`** | Inspector, Operations, Support, Finance, Moderator, Admin, Super Admin | Compact top bar (Role badge, Audit/Alert indicator) + Role-filtered left sidebar |

---

## 2. Responsive Breakpoints

- **Mobile (`< 640px`):** Single-column product grid (or 2-column compact cards), slide-over filter drawer, sticky bottom "Buy Now / Add to Cart" bar on Product Detail, stacked table cards.
- **Tablet (`640px – 1024px`):** 2–3 column product grid, collapsible sidebar.
- **Desktop (`> 1024px`):** Max container `1280px` (`max-w-7xl`), 4-column product grid, persistent filter/dashboard sidebars.

---

## 3. Key User Journeys

1. **Buyer Discovery → Checkout:**
   `Home / Search` → `Filter & Compare` → `Product Detail (Inspect Grade & Seller Badges)` → `Cart + Coupon` → `Address Selection` → `Razorpay Checkout` → `Order Confirmation & Invoice`.
2. **C2C / B2C Seller Listing → Payout:**
   `Switch to Seller` → `Complete KYC / Business Docs` → `Create Product (Dynamic Category Attributes + Condition Grade + Photos)` → `Moderation Approval` → `(Optional) Request Inspection` → `Order Fulfillment & Shipment` → `Settlement Payout`.
3. **Inspector Flow:**
   `OpsAdminLayout (Inspector)` → `Assigned Inspections` → `Execute Category Checklist + Upload Evidence Photos + Assign Grade` → `Submit Report`.
