# WorkNest

Multi-tenant HR and leave management SaaS. See [PROJECT.md](PROJECT.md) for full architecture documentation.

## Quick Start

```bash
# Backend
cd backend && composer install && cp .env.example .env && php artisan key:generate

# Frontend
cd frontend && npm install && cp .env.example .env.local && npm run dev
```

## Deployment

- **Frontend** → Vercel (wildcard subdomain: `*.worknest.app`)
- **Backend** → Railway or Render
- **Database** → PostgreSQL (Railway or Render managed)
