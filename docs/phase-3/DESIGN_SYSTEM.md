# ReCommerce – UI/UX Design System & Tokens

**Document ID:** REC-UX-001  
**Version:** 1.0  
**Phase:** Phase 3 – UI/UX and Design System  
**Stack:** React + Vite + Tailwind CSS + Lucide React

---

## 1. Visual Identity & Design Principles

ReCommerce must feel like a **high-trust, modern commercial marketplace**—combining the clarity of a premium electronics/retail storefront with transparent pre-owned trust signals.

1. **Trust-First Hierarchy:** Condition grade, inspection status, and seller verification are immediately scannable on every product card and detail page—never buried in fine print.
2. **Clear Separation of Trust Badges:**
   - **Verified Seller** (Identity/GST checked) uses a neutral blue/slate shield.
   - **ReCommerce Inspected** (Physical product graded by an Inspector) uses a distinct emerald checkmark badge.
3. **Functional Clarity over Decoration:** Zero gratuitous animations; fast skeleton states, crisp tabular pricing (`₹` INR), and accessible form validation.

---

## 2. Color Palette & Semantic Tokens

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-primary` | `#0F766E` (Deep Teal) | Primary CTAs, active nav states, brand accents |
| `--color-primary-hover` | `#115E59` | Hover state for primary buttons |
| `--color-secondary` | `#0F172A` (Slate 900) | Headings, high-contrast text, dark nav |
| `--color-accent` | `#D97706` (Amber 600) | Featured listings, promotional highlights |
| `--color-bg-page` | `#F8FAFC` (Slate 50) | App background |
| `--color-bg-surface` | `#FFFFFF` | Cards, modals, tables, drawers |
| `--color-border` | `#E2E8F0` (Slate 200) | Hairline dividers, input borders |
| `--color-text-primary` | `#0F172A` | Primary body & titles |
| `--color-text-muted` | `#475569` (Slate 600) | Secondary metadata, labels |
| `--color-success` | `#15803D` | Paid, Delivered, Approved, Inspected |
| `--color-warning` | `#B45309` | Pending moderation, Reserved, In-progress |
| `--color-danger` | `#B91C1C` | Rejected, Failed payment, Fraud/Dispute |

### Condition Grade Tokens
| Grade | Label | Background | Text / Border |
| :--- | :--- | :--- | :--- |
| **Grade A** | Excellent | `#DCFCE7` | `#166534` / `#86EFAC` |
| **Grade B** | Good | `#DBEAFE` | `#1E40AF` / `#93C5FD` |
| **Grade C** | Fair | `#FEF3C7` | `#92400E` / `#FCD34D` |
| **Grade D** | Significant Defects | `#FFEDD5` | `#9A3412` / `#FDBA74` |
| **Parts** | For Parts / Repair | `#F1F5F9` | `#334155` / `#CBD5E1` |

---

## 3. Typography, Spacing & Elevation

- **Font Stack:**
  - UI / Headings: `'Plus Jakarta Sans', 'Inter', system-ui, sans-serif`
  - Monospace (Order IDs, SKUs, GSTIN, Invoice #): `'JetBrains Mono', monospace`
- **Numeric Formatting:** `font-variant-numeric: tabular-nums` on all prices (`₹24,999.00`), quantities, and financial tables.
- **Type Scale:**
  - `H1`: `30px` / `1.875rem` (Bold, `-0.02em`)
  - `H2`: `24px` / `1.5rem` (SemiBold)
  - `H3`: `18px` / `1.125rem` (SemiBold)
  - `Body`: `14px–16px` (`0.875rem–1rem`)
  - `Caption / Badge`: `12px` (`0.75rem`, Medium)
- **Spacing & Radii:** 4px base grid (`4, 8, 12, 16, 24, 32, 48`); Cards `rounded-xl` (`12px`), Inputs/Buttons `rounded-lg` (`8px`), Badges `rounded-full`.
- **Elevation:** Subtle borders (`1px solid #E2E8F0`) + minimal shadow (`0 1px 3px rgba(15, 23, 42, 0.06)`) on interactive cards; `0 10px 25px rgba(15, 23, 42, 0.12)` on modals/drawers.
