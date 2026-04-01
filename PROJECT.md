# WorkNest — Project Architecture & Documentation

## What Is WorkNest?

WorkNest is a multi-tenant SaaS for HR and leave management. Companies sign up and each gets a fully isolated workspace (a "tenant") at their own subdomain, e.g. `acme.worknest.app`. Within that workspace, admins manage employees, define leave policies, and set approval chains. Employees submit leave requests, managers approve or reject them, and balances auto-update.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router) + TypeScript |
| UI Library | Mantine v7 |
| Backend | Laravel 11 (PHP 8.3) |
| Database | PostgreSQL 16 with Row Level Security |
| Auth | Laravel Sanctum (API tokens) |
| Email | Resend (via Laravel Mail driver) |
| Billing | Stripe (subscriptions) |
| Frontend Deploy | Vercel (wildcard subdomain) |
| Backend Deploy | Railway / Render |

---

## Multi-Tenancy Model

### Subdomain Routing
Each tenant gets a unique subdomain: `{slug}.worknest.app`.

- **Next.js middleware** reads `req.headers.host`, extracts the slug, and passes it to the API via `X-Tenant-Slug` header.
- **Laravel `TenantResolver` middleware** looks up the tenant by slug and sets it in the request. It then runs `SET app.tenant_id = <id>` on the PostgreSQL connection, activating Row Level Security for that request.

### Database Isolation — PostgreSQL Row Level Security (RLS)
Every tenant-scoped table has:
1. `tenant_id UUID NOT NULL` column that references the `tenants` table.
2. `ALTER TABLE <table> ENABLE ROW LEVEL SECURITY;`
3. A RLS policy: `CREATE POLICY tenant_isolation ON <table> USING (tenant_id = current_setting('app.tenant_id')::uuid);`

This means even a raw `SELECT * FROM leave_requests` query will only return rows belonging to the active tenant. There is no application-level `WHERE tenant_id = ?` required (though models do set the tenant for writes).

The `tenants` table itself is not RLS-protected (it's the root identity store). Super-admin queries that bypass RLS use a separate database role.

---

## Database Schema

### `tenants`
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| name | VARCHAR | Company display name |
| slug | VARCHAR UNIQUE | Used for subdomain |
| stripe_customer_id | VARCHAR | Stripe billing |
| stripe_subscription_id | VARCHAR | |
| plan | ENUM | `trial`, `starter`, `growth`, `enterprise` |
| trial_ends_at | TIMESTAMP | |
| created_at / updated_at | TIMESTAMP | |

### `users`
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| tenant_id | UUID FK | RLS-protected |
| email | VARCHAR UNIQUE per tenant | |
| password | VARCHAR (hashed) | |
| role | ENUM | `super_admin`, `admin`, `manager`, `employee` |
| created_at / updated_at | TIMESTAMP | |

### `departments`
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| tenant_id | UUID FK | RLS |
| name | VARCHAR | |
| manager_id | UUID FK → employees | Nullable |

### `employees`
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| tenant_id | UUID FK | RLS |
| user_id | UUID FK → users | 1:1 |
| department_id | UUID FK → departments | Nullable |
| first_name / last_name | VARCHAR | |
| job_title | VARCHAR | |
| start_date | DATE | Used for accrual calculations |
| is_active | BOOLEAN | |

### `leave_types`
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| tenant_id | UUID FK | RLS |
| name | VARCHAR | e.g. "Annual Leave", "Sick Leave" |
| color | VARCHAR | Hex code for calendar display |
| requires_approval | BOOLEAN | Some types auto-approve |
| is_paid | BOOLEAN | |

### `leave_policies`
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| tenant_id | UUID FK | RLS |
| leave_type_id | UUID FK → leave_types | |
| days_allowed | INTEGER | Per year |
| carry_over_days | INTEGER | Max days that roll over |
| accrual_type | ENUM | `upfront`, `monthly`, `none` |

### `leave_balances`
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| tenant_id | UUID FK | RLS |
| employee_id | UUID FK → employees | |
| leave_type_id | UUID FK → leave_types | |
| year | INTEGER | |
| entitled_days | DECIMAL | |
| used_days | DECIMAL | |
| pending_days | DECIMAL | In-flight requests |

### `leave_requests`
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| tenant_id | UUID FK | RLS |
| employee_id | UUID FK → employees | |
| leave_type_id | UUID FK → leave_types | |
| start_date | DATE | |
| end_date | DATE | |
| days_requested | DECIMAL | Computed (excludes weekends/holidays) |
| status | ENUM | `pending`, `approved`, `rejected`, `cancelled` |
| reason | TEXT | Employee's note |
| rejection_reason | TEXT | Populated on rejection |
| current_step | INTEGER | Which approval step is active |

### `approval_steps`
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| tenant_id | UUID FK | RLS |
| leave_type_id | UUID FK → leave_types | Nullable = applies to all |
| step_order | INTEGER | 1, 2, 3… |
| approver_role | ENUM | `manager`, `hr`, `admin` |
| approver_id | UUID FK → employees | Nullable = role-based |

### `leave_approvals`
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| tenant_id | UUID FK | RLS |
| leave_request_id | UUID FK | |
| step | INTEGER | |
| approver_id | UUID FK → employees | |
| decision | ENUM | `approved`, `rejected` |
| comment | TEXT | |
| decided_at | TIMESTAMP | |

---

## API Design

All API routes are prefixed `/api/v1/`. The `X-Tenant-Slug` header or subdomain resolves the tenant on every request.

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Company sign-up (creates tenant + admin user) |
| POST | `/auth/login` | Login → returns Sanctum token |
| POST | `/auth/logout` | Revoke token |
| GET | `/auth/me` | Current user + tenant info |

### Employees
| Method | Endpoint | Description |
|---|---|---|
| GET | `/employees` | List all employees |
| POST | `/employees` | Create employee + user account |
| GET | `/employees/{id}` | Get employee profile |
| PUT | `/employees/{id}` | Update employee |
| DELETE | `/employees/{id}` | Deactivate employee |

### Leave Types & Policies
| Method | Endpoint | Description |
|---|---|---|
| GET | `/leave-types` | List leave types |
| POST | `/leave-types` | Create leave type |
| PUT | `/leave-types/{id}` | Update |
| GET | `/leave-policies` | List policies |
| POST | `/leave-policies` | Create policy |
| PUT | `/leave-policies/{id}` | Update policy |

### Leave Requests
| Method | Endpoint | Description |
|---|---|---|
| GET | `/leave-requests` | List (scoped by role: own / team / all) |
| POST | `/leave-requests` | Submit request |
| GET | `/leave-requests/{id}` | Get detail |
| PATCH | `/leave-requests/{id}/approve` | Approve (manager/admin) |
| PATCH | `/leave-requests/{id}/reject` | Reject with reason |
| PATCH | `/leave-requests/{id}/cancel` | Cancel own request |

### Dashboard & Calendar
| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard/stats` | Leave stats per department |
| GET | `/dashboard/balances` | Current user's balances |
| GET | `/calendar` | Who's out (date range) |

### Billing
| Method | Endpoint | Description |
|---|---|---|
| POST | `/billing/checkout` | Create Stripe checkout session |
| POST | `/billing/portal` | Stripe customer portal session |
| POST | `/billing/webhook` | Stripe webhook receiver |

---

## Frontend Structure

```
frontend/src/
├── app/
│   ├── (public)/           # Landing page, pricing
│   │   ├── page.tsx
│   │   └── pricing/page.tsx
│   ├── (auth)/             # Login, signup — no tenant required
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   └── (tenant)/           # All tenant-scoped pages
│       ├── layout.tsx      # Loads tenant context, checks auth
│       ├── dashboard/page.tsx
│       ├── leave/
│       │   ├── page.tsx        # My leave requests + balances
│       │   └── new/page.tsx    # Submit request
│       ├── approvals/page.tsx  # Manager: pending requests
│       ├── calendar/page.tsx   # Who's out calendar
│       ├── team/page.tsx       # Admin: employee directory
│       └── settings/
│           ├── leave-types/page.tsx
│           ├── policies/page.tsx
│           └── approval-chains/page.tsx
├── components/
│   ├── layout/             # Shell, Navbar, Header
│   ├── leave/              # LeaveCard, BalanceWidget, RequestForm
│   ├── calendar/           # CalendarView
│   └── ui/                 # Shared Mantine-based components
├── lib/
│   ├── api.ts              # Axios client (injects tenant slug + auth token)
│   ├── tenant.ts           # Tenant context utilities
│   └── auth.ts             # Auth helpers
├── hooks/                  # useLeaveRequests, useBalances, useApprovals …
├── types/                  # TypeScript types mirroring API responses
└── middleware.ts            # Next.js middleware for subdomain → tenant slug
```

---

## Roles & Permissions

| Action | Employee | Manager | Admin |
|---|---|---|---|
| View own leave | ✓ | ✓ | ✓ |
| Submit leave request | ✓ | ✓ | ✓ |
| Approve/reject team leave | — | ✓ | ✓ |
| View all leave (any dept) | — | — | ✓ |
| Manage employees | — | — | ✓ |
| Configure leave types/policies | — | — | ✓ |
| Configure approval chains | — | — | ✓ |
| View department calendar | ✓ (own dept) | ✓ (own team) | ✓ (all) |

---

## Email Notifications (Resend)

Triggered via Laravel queued jobs:

| Event | Recipients |
|---|---|
| Leave request submitted | Relevant approvers at step 1 |
| Leave request approved (step) | Employee + next approver (if multi-step) |
| Leave request fully approved | Employee |
| Leave request rejected | Employee |
| Leave request cancelled | Approvers who had pending tasks |
| Welcome (company sign-up) | Admin user |
| Employee invitation | New employee |

---

## Stripe Billing

- Plans: `trial` (14 days, free), `starter` ($29/mo, ≤25 employees), `growth` ($79/mo, ≤100 employees), `enterprise` (custom)
- On sign-up: tenant is created with `plan = trial`, `trial_ends_at = now + 14 days`.
- After trial: redirect to Stripe Checkout. Webhook updates `plan` and `stripe_subscription_id` on payment.
- Gate: Laravel middleware `EnsureActiveSubscription` returns 402 if plan is `trial` and trial has expired.

---

## Local Development

### Prerequisites
- PHP 8.3 + Composer
- Node.js 22+
- PostgreSQL 16+

### Backend Setup
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
# Update .env with your local DB credentials
php artisan migrate
php artisan db:seed         # Seeds a demo tenant
php artisan serve           # Runs on :8000
```

### Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
npm run dev                 # Runs on :3000
```

### Testing subdomains locally
Add entries to `/etc/hosts`:
```
127.0.0.1 acme.localhost
127.0.0.1 demo.localhost
```
Then visit `http://acme.localhost:3000`.

---

## Deployment Checklist

### Backend (Railway / Render)
- [ ] Set `APP_ENV=production`, `APP_DEBUG=false`
- [ ] Set `DB_*` to managed PostgreSQL credentials
- [ ] Set `RESEND_API_KEY`
- [ ] Set `STRIPE_KEY`, `STRIPE_SECRET`, `STRIPE_WEBHOOK_SECRET`
- [ ] Set `FRONTEND_URL=https://*.worknest.app` for CORS
- [ ] Run `php artisan migrate --force` on deploy
- [ ] Configure queue worker (`php artisan queue:work`)

### Frontend (Vercel)
- [ ] Set `NEXT_PUBLIC_API_URL` to the Railway/Render backend URL
- [ ] Configure wildcard domain `*.worknest.app` in Vercel
- [ ] Set root domain `worknest.app` to the public landing page

---

## Security Notes

- RLS policies prevent cross-tenant data leakage at the DB level, independent of application code.
- Sanctum tokens are scoped per user; the tenant is resolved from the token's user record, not a client-supplied header (the header is only used for unauthenticated tenant lookup like the login page).
- All API routes require authentication except `/auth/register` and `/auth/login`.
- Passwords are hashed with bcrypt (Laravel default).
- Stripe webhooks are verified with the signing secret before processing.
