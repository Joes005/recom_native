# ReCommerce — Hybrid C2C + B2C Marketplace

A full-stack, multi-vendor **ReCommerce** marketplace built for **Tamil Nadu, India** (and architected for Pan-India & international expansion).

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, React Hook Form, Zod, Lucide React, Recharts
- **Backend:** Python 3.12, Django 5.1, Django REST Framework, Simple JWT (refresh rotation + blacklisting), Django Filter, Celery, drf-spectacular (OpenAPI)
- **Database & Infra:** PostgreSQL 16/19 (managed with pgAdmin 4), Redis, S3-compatible storage (MinIO), Razorpay, Docker Compose

## Project Structure
```text
ReCommerce/
├── backend/                # Django REST API (/api/v1/) across 11 domain apps
│   ├── config/             # Settings (base, dev, prod, test), Celery, root URLs
│   ├── core/               # Base UUID/timestamp models, RBAC permissions, envelopes
│   └── apps/               # accounts, sellers, catalog, inventory, shopping,
│                           # orders, payments, inspections, logistics, trust,
│                           # communications, admin_ops
├── frontend/               # React + Vite + Tailwind SPA (4 role-scoped shells)
├── docs/                   # Phase 1–3 BRD, SRS, Architecture, ERD, UX & Launch docs
├── docker-compose.yml      # PostgreSQL, pgAdmin 4, Redis, MinIO, Backend, Celery, Vite
└── .env.example            # Environment variable template
```

## Quick Start
1. Copy `.env.example` to `.env` and configure PostgreSQL & Razorpay keys.
2. Backend:
   ```powershell
   cd backend
   python -m venv .venv
   .\.venv\Scripts\python.exe -m pip install -r requirements\dev.txt
   .\.venv\Scripts\python.exe manage.py migrate
   .\.venv\Scripts\python.exe manage.py seed_categories
   .\.venv\Scripts\python.exe manage.py runserver
   ```
3. Frontend:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
