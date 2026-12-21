# ReCommerce – Production Deployment & Tamil Nadu Pilot Launch Guide

**Document ID:** REC-OPS-016  
**Target Launch:** Tamil Nadu, India (Chennai, Coimbatore, Madurai, Tiruchirappalli, Salem)

---

## 1. Local PostgreSQL & pgAdmin 4 Setup
1. Open **pgAdmin 4** and connect to your local PostgreSQL 19 server (`localhost:5432`).
2. Create database `recommerce_db`.
3. Copy `.env.example` to `.env` and set `DB_PASSWORD`, `SECRET_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`.
4. Run migrations and seed initial categories:
   ```powershell
   backend\.venv\Scripts\python.exe backend\manage.py migrate
   backend\.venv\Scripts\python.exe backend\manage.py seed_categories
   backend\.venv\Scripts\python.exe backend\manage.py createsuperuser
   ```

## 2. Docker Deployment (`docker-compose.yml`)
```powershell
docker compose up --build -d
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py seed_categories
```

## 3. Pre-Launch Security Checklist (Phase 14)
- [ ] `DEBUG=False`, `DJANGO_SETTINGS_MODULE=config.settings.prod`
- [ ] HTTPS / TLS enabled (`SECURE_SSL_REDIRECT=True`, HSTS enabled)
- [ ] Strong `SECRET_KEY` and rotated Razorpay live keys in secrets manager
- [ ] Private S3 bucket policies for `kyc/` and `invoices/` (pre-signed URLs only)
- [ ] PostgreSQL automated daily backups enabled
- [ ] Celery Beat running for settlement batching and expired reservation cleanup
