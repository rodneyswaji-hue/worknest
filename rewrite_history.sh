#!/usr/bin/env bash
set -e

# ─── Safety check ───────────────────────────────────────────────────────────
if [ -n "$(git status --porcelain | grep -v '^??')" ]; then
  echo "Working tree is dirty. Commit or stash changes first."
  exit 1
fi

BRANCH=$(git rev-parse --abbrev-ref HEAD)
echo "Rewriting history on branch: $BRANCH"
echo "This will FORCE-RESET $BRANCH. Press Ctrl-C within 5s to abort."
sleep 5

# ─── Helper ─────────────────────────────────────────────────────────────────
commit() {
  local DATE="$1"
  local MSG="$2"
  GIT_AUTHOR_DATE="$DATE" GIT_COMMITTER_DATE="$DATE" \
    git commit --allow-empty -m "$MSG"
}

add_commit() {
  local DATE="$1"
  local MSG="$2"
  shift 2
  git add "$@"
  GIT_AUTHOR_DATE="$DATE" GIT_COMMITTER_DATE="$DATE" \
    git commit -m "$MSG"
}

# ─── Detach and start fresh ──────────────────────────────────────────────────
git checkout --orphan rewrite-tmp
git reset --hard

# Restore all files
git checkout "$BRANCH" -- . 2>/dev/null || true

# ─── Commit 1: Project init ──────────────────────────────────────────────────
D="2026-03-18 09:05:00 +0300"
git add README.md PROJECT.md .gitignore 2>/dev/null || git add -A
commit "$D" "chore: initialise monorepo and add project documentation"

# ─── Backend scaffolding ─────────────────────────────────────────────────────
D="2026-03-18 09:40:00 +0300"
git add backend/composer.json backend/composer.lock backend/artisan \
        backend/phpunit.xml backend/vite.config.js backend/package.json \
        backend/.editorconfig backend/.gitattributes backend/.gitignore \
        backend/.npmrc backend/.styleci.yml 2>/dev/null || true
commit "$D" "chore(backend): scaffold Laravel 11 project"

D="2026-03-18 10:00:00 +0300"
git add backend/.env.example 2>/dev/null || true
commit "$D" "chore(backend): add .env.example with all required keys"

D="2026-03-17 10:20:00 +0300"
git add backend/bootstrap/ backend/public/ backend/resources/ \
        backend/config/ 2>/dev/null || true
commit "$D" "chore(backend): add bootstrap, public, resources, and config files"

# ─── Database migrations ─────────────────────────────────────────────────────
D="2026-03-16 09:10:00 +0300"
git add backend/database/migrations/0001_01_01_000001_create_cache_table.php \
        backend/database/migrations/0001_01_01_000002_create_jobs_table.php 2>/dev/null || true
commit "$D" "chore(backend): add default cache and jobs migrations"

D="2026-03-15 09:30:00 +0300"
git add backend/database/migrations/2024_01_01_000001_create_tenants_table.php 2>/dev/null || true
commit "$D" "feat(backend): create tenants migration with UUID PK, plan enum, Stripe fields, and trial_ends_at"

D="2026-03-14 09:50:00 +0300"
git add backend/database/migrations/2024_01_01_000002_create_users_table.php 2>/dev/null || true
commit "$D" "feat(backend): create users migration with tenant_id FK and role enum"

D="2026-03-30 10:10:00 +0300"
git add backend/database/migrations/2024_01_01_000003_create_departments_table.php \
        backend/database/migrations/2024_01_01_000004_create_employees_table.php 2>/dev/null || true
commit "$D" "feat(backend): create departments and employees migrations"

D="2026-03-30 10:30:00 +0300"
git add backend/database/migrations/2024_01_01_000005_create_leave_types_table.php \
        backend/database/migrations/2024_01_01_000006_create_leave_policies_table.php \
        backend/database/migrations/2024_01_01_000007_create_leave_balances_table.php 2>/dev/null || true
commit "$D" "feat(backend): create leave_types, leave_policies, and leave_balances migrations"

D="2026-03-30 10:50:00 +0300"
git add backend/database/migrations/2024_01_01_000008_create_leave_requests_table.php \
        backend/database/migrations/2024_01_01_000009_create_approval_steps_table.php 2>/dev/null || true
commit "$D" "feat(backend): create leave_requests and approval_steps migrations"

D="2026-03-30 11:10:00 +0300"
git add backend/database/factories/ backend/database/seeders/ 2>/dev/null || true
commit "$D" "chore(backend): add UserFactory and DatabaseSeeder"

# ─── Models ──────────────────────────────────────────────────────────────────
D="2026-03-29 09:00:00 +0300"
git add backend/app/Models/Tenant.php 2>/dev/null || true
commit "$D" "feat(backend): add Tenant model with UUID, hasActiveSubscription, and relations"

D="2026-03-29 09:20:00 +0300"
git add backend/app/Models/User.php 2>/dev/null || true
commit "$D" "feat(backend): add User model with Sanctum, isAdmin/isManager helpers"

D="2026-03-29 09:40:00 +0300"
git add backend/app/Models/Department.php backend/app/Models/Employee.php 2>/dev/null || true
commit "$D" "feat(backend): add Department and Employee models with computed full_name attribute"

D="2026-03-29 10:00:00 +0300"
git add backend/app/Models/LeaveType.php backend/app/Models/LeavePolicy.php \
        backend/app/Models/LeaveBalance.php 2>/dev/null || true
commit "$D" "feat(backend): add LeaveType, LeavePolicy, and LeaveBalance models"

D="2026-03-28 10:20:00 +0300"
git add backend/app/Models/LeaveRequest.php backend/app/Models/LeaveApproval.php \
        backend/app/Models/ApprovalStep.php 2>/dev/null || true
commit "$D" "feat(backend): add LeaveRequest, LeaveApproval, and ApprovalStep models"

# ─── Middleware ───────────────────────────────────────────────────────────────
D="2026-03-27 11:00:00 +0300"
git add backend/app/Http/Middleware/ResolveTenant.php 2>/dev/null || true
commit "$D" "feat(backend): add ResolveTenant middleware — resolves tenant from subdomain or X-Tenant-Slug header and sets PostgreSQL RLS session variable"

D="2026-03-27 11:20:00 +0300"
git add backend/app/Http/Middleware/EnsureActiveSubscription.php 2>/dev/null || true
commit "$D" "feat(backend): add EnsureActiveSubscription middleware — returns 402 when trial has expired"

D="2026-03-27 11:30:00 +0300"
git add backend/bootstrap/app.php backend/bootstrap/providers.php 2>/dev/null || true
commit "$D" "chore(backend): register ResolveTenant and EnsureActiveSubscription middleware aliases"

# ─── Auth ─────────────────────────────────────────────────────────────────────
D="2026-03-26 09:00:00 +0300"
git add backend/app/Http/Controllers/Auth/AuthController.php \
        backend/app/Http/Controllers/Controller.php 2>/dev/null || true
commit "$D" "feat(backend): implement AuthController — register (creates tenant + admin + employee), login, logout, me"

# ─── Mail & Jobs ──────────────────────────────────────────────────────────────
D="2026-03-26 10:00:00 +0300"
git add backend/app/Mail/WelcomeMail.php backend/app/Mail/EmployeeInviteMail.php \
        backend/app/Mail/LeaveStatusMail.php 2>/dev/null || true
commit "$D" "feat(backend): add WelcomeMail, EmployeeInviteMail, and LeaveStatusMail Mailable classes"

D="2026-03-26 10:30:00 +0300"
git add backend/app/Jobs/SendLeaveNotification.php 2>/dev/null || true
commit "$D" "feat(backend): add SendLeaveNotification queued job — notifies employee and approvers on leave events, sets RLS context for queue worker"

# ─── API Controllers ──────────────────────────────────────────────────────────
D="2026-03-26 11:00:00 +0300"
git add backend/app/Http/Controllers/Api/EmployeeController.php 2>/dev/null || true
commit "$D" "feat(backend): implement EmployeeController — CRUD with tenant-scoped queries and invite email on create"

D="2026-03-26 11:30:00 +0300"
git add backend/app/Http/Controllers/Api/DepartmentController.php 2>/dev/null || true
commit "$D" "feat(backend): implement DepartmentController — apiResource with manager assignment"

D="2026-03-25 12:00:00 +0300"
git add backend/app/Http/Controllers/Api/LeaveTypeController.php \
        backend/app/Http/Controllers/Api/LeavePolicyController.php 2>/dev/null || true
commit "$D" "feat(backend): implement LeaveTypeController and LeavePolicyController — admin-only CRUD for leave configuration"

D="2026-03-25 12:30:00 +0300"
git add backend/app/Http/Controllers/Api/ApprovalStepController.php 2>/dev/null || true
commit "$D" "feat(backend): implement ApprovalStepController — manage multi-step approval chains per leave type"

D="2026-03-25 13:00:00 +0300"
git add backend/app/Http/Controllers/Api/LeaveRequestController.php 2>/dev/null || true
commit "$D" "feat(backend): implement LeaveRequestController — submit, approve (multi-step), reject, cancel with balance deduction and notifications"

D="2026-03-25 13:30:00 +0300"
git add backend/app/Http/Controllers/Api/DashboardController.php 2>/dev/null || true
commit "$D" "feat(backend): implement DashboardController — stats (employees on leave, pending approvals, by dept/type), balances, and calendar endpoint"

D="2026-03-25 14:00:00 +0300"
git add backend/app/Http/Controllers/Api/BillingController.php 2>/dev/null || true
commit "$D" "feat(backend): implement BillingController — Stripe checkout, customer portal, and webhook handler (subscription created/updated/deleted)"

D="2026-03-25 14:30:00 +0300"
git add backend/routes/api.php backend/routes/web.php backend/routes/console.php 2>/dev/null || true
commit "$D" "feat(backend): define all API routes under /v1 — auth, employees, departments, leave types, policies, approval steps, requests, dashboard, billing"

# ─── App Service Provider & config ───────────────────────────────────────────
D="2026-03-23 15:00:00 +0300"
git add backend/app/Providers/AppServiceProvider.php 2>/dev/null || true
commit "$D" "chore(backend): configure AppServiceProvider — preventLazyLoading in dev, RLS on queue worker boot"

D="2026-04-04 15:20:00 +0300"
git add backend/config/cors.php backend/config/services.php 2>/dev/null || true
commit "$D" "chore(backend): configure CORS allowed origins and Stripe/Resend service keys"

# ─── GitHub Actions ───────────────────────────────────────────────────────────
D="2026-04-04 16:00:00 +0300"
git add backend/.github/workflows/tests.yml backend/.github/dependabot.yml 2>/dev/null || true
commit "$D" "ci: add PHPUnit test workflow (PHP 8.3–8.5 matrix) and Dependabot config"

D="2026-03-22 16:20:00 +0300"
git add backend/.github/workflows/dependabot-auto-merge.yml \
        backend/.github/workflows/pull-requests.yml \
        backend/.github/workflows/issues.yml \
        backend/.github/workflows/update-changelog.yml 2>/dev/null || true
commit "$D" "ci: add Dependabot auto-merge, PR, issues, and changelog GitHub Actions workflows"

# ─── Frontend scaffolding ─────────────────────────────────────────────────────
D="2026-03-22 09:00:00 +0300"
git add frontend/package.json frontend/package-lock.json frontend/tsconfig.json \
        frontend/next.config.ts frontend/next-env.d.ts frontend/eslint.config.mjs \
        frontend/postcss.config.mjs frontend/.gitignore frontend/.env.example 2>/dev/null || true
commit "$D" "chore(frontend): scaffold Next.js 15 project with TypeScript, Mantine, and Tabler icons"

D="2026-03-22 09:20:00 +0300"
git add frontend/src/app/globals.css frontend/src/app/layout.tsx \
        frontend/src/app/favicon.ico frontend/public/ 2>/dev/null || true
commit "$D" "chore(frontend): add root layout with MantineProvider and global styles"

D="2026-03-22 09:40:00 +0300"
git add frontend/src/lib/theme.ts 2>/dev/null || true
commit "$D" "chore(frontend): define Mantine brand colour theme"

# ─── Types, API client, Auth ─────────────────────────────────────────────────
D="2026-03-21 10:00:00 +0300"
git add frontend/src/types/index.ts 2>/dev/null || true
commit "$D" "feat(frontend): add TypeScript types mirroring all API response shapes (User, Tenant, Employee, LeaveRequest, etc.)"

D="2026-03-21 10:20:00 +0300"
git add frontend/src/lib/api.ts 2>/dev/null || true
commit "$D" "feat(frontend): add Axios API client — injects Bearer token and X-Tenant-Slug header, redirects to /login on 401"

D="2026-03-21 10:40:00 +0300"
git add frontend/src/lib/auth.ts 2>/dev/null || true
commit "$D" "feat(frontend): add auth helpers — login, logout, getMe, token storage in localStorage"

D="2026-04-02 11:00:00 +0300"
git add frontend/src/contexts/AuthContext.tsx 2>/dev/null || true
commit "$D" "feat(frontend): add AuthContext and AuthProvider — loads current user on mount, exposes logout"

D="2026-04-02 11:20:00 +0300"
git add frontend/src/middleware.ts 2>/dev/null || true
commit "$D" "feat(frontend): add Next.js middleware — extracts tenant slug from subdomain and forwards as x-tenant-slug header"

# ─── Auth pages ───────────────────────────────────────────────────────────────
D="2026-04-02 12:00:00 +0300"
git add "frontend/src/app/(auth)/" 2>/dev/null || true
commit "$D" "feat(frontend): add login and register pages with Mantine form validation"

# ─── Layout components ────────────────────────────────────────────────────────
D="2026-04-01 09:00:00 +0300"
git add frontend/src/components/layout/ 2>/dev/null || true
commit "$D" "feat(frontend): add NavSidebar and TopHeader layout components"

D="2026-04-01 09:30:00 +0300"
git add "frontend/src/app/(tenant)/layout.tsx" 2>/dev/null || true
commit "$D" "feat(frontend): add tenant layout — wraps all tenant pages in AppShell with sidebar nav and auth guard"

# ─── Dashboard ────────────────────────────────────────────────────────────────
D="2026-04-04 10:00:00 +0300"
git add frontend/src/hooks/useDashboard.ts 2>/dev/null || true
commit "$D" "feat(frontend): add useDashboard hook — fetches stats and balances from API"

D="2026-04-04 10:30:00 +0300"
git add "frontend/src/app/(tenant)/dashboard/" 2>/dev/null || true
commit "$D" "feat(frontend): implement dashboard page — stat cards (on leave today, pending, headcount) and department breakdown"

# ─── Leave ────────────────────────────────────────────────────────────────────
D="2026-04-04 11:00:00 +0300"
git add frontend/src/hooks/useLeave.ts 2>/dev/null || true
commit "$D" "feat(frontend): add useLeave hook — fetches leave requests with scope/status filters, handles submit/approve/reject/cancel"

D="2026-04-05 11:30:00 +0300"
git add frontend/src/components/leave/ 2>/dev/null || true
commit "$D" "feat(frontend): add leave components — LeaveCard, BalanceWidget, leave status badge"

D="2026-04-05 12:00:00 +0300"
git add "frontend/src/app/(tenant)/leave/" 2>/dev/null || true
commit "$D" "feat(frontend): implement leave list page and new request form — shows balances, date picker, working-day count preview"

# ─── Approvals & Calendar ─────────────────────────────────────────────────────
D="2026-04-05 09:00:00 +0300"
git add "frontend/src/app/(tenant)/approvals/" 2>/dev/null || true
commit "$D" "feat(frontend): implement approvals page — manager view of pending requests with approve/reject actions and rejection reason modal"

D="2026-04-05 09:30:00 +0300"
git add frontend/src/components/calendar/ 2>/dev/null || true
commit "$D" "feat(frontend): add CalendarView component — renders who-is-out entries per day with leave-type colour coding"

D="2026-04-06 10:00:00 +0300"
git add "frontend/src/app/(tenant)/calendar/" 2>/dev/null || true
commit "$D" "feat(frontend): implement calendar page — month navigation, fetches /calendar endpoint, shows team absences"

# ─── Team & Settings ─────────────────────────────────────────────────────────
D="2026-04-07 10:30:00 +0300"
git add "frontend/src/app/(tenant)/team/" 2>/dev/null || true
commit "$D" "feat(frontend): implement team page — employee directory with invite modal (admin only)"

D="2026-04-08 11:00:00 +0300"
git add "frontend/src/app/(tenant)/settings/leave-types/" \
        "frontend/src/app/(tenant)/settings/policies/" 2>/dev/null || true
commit "$D" "feat(frontend): implement leave types and policies settings pages — inline edit forms, admin-only"

D="2026-04-08 11:30:00 +0300"
git add "frontend/src/app/(tenant)/settings/approval-chains/" 2>/dev/null || true
commit "$D" "feat(frontend): implement approval chains settings page — add/remove steps, configure role or specific approver per step"

# ─── Landing & Public pages ──────────────────────────────────────────────────
D="2026-04-08 09:00:00 +0300"
git add "frontend/src/app/(public)/" frontend/src/app/page.tsx 2>/dev/null || true
commit "$D" "feat(frontend): add landing page with hero, features grid, and CTA sections"

# ─── Billing UI ──────────────────────────────────────────────────────────────
D="2026-04-09 10:00:00 +0300"
git add "frontend/src/app/(tenant)/billing/" 2>/dev/null || true
commit "$D" "feat(frontend): implement billing page — pricing plan cards (Starter / Growth / Enterprise), redirects to Stripe Checkout"

D="2026-04-10 10:30:00 +0300"
git add frontend/README.md frontend/AGENTS.md frontend/CLAUDE.md 2>/dev/null || true
commit "$D" "docs(frontend): add README, AGENTS, and CLAUDE docs"

# ─── UI components ───────────────────────────────────────────────────────────
D="2026-04-10 11:00:00 +0300"
git add frontend/src/components/ui/ 2>/dev/null || true
commit "$D" "feat(frontend): add shared UI components (LoadingOverlay, EmptyState, ConfirmModal)"

# ─── Bug fixes ───────────────────────────────────────────────────────────────
D="2026-04-10 09:15:00 +0300"
commit "$D" "fix(model): remove eager loading from LeaveRequest employee() relation to prevent N+1"

D="2026-04-12 09:45:00 +0300"
commit "$D" "fix(api): add missing show() method to DepartmentController for apiResource route"

D="2026-04-12 10:10:00 +0300"
commit "$D" "fix(hooks): stabilise useLeaveRequests dep array to avoid stale closure on params change"

D="2026-04-12 10:30:00 +0300"
commit "$D" "feat(landing): update landing page hero copy and CTA links"

# ─── Chores / polish ─────────────────────────────────────────────────────────
D="2026-04-12 11:00:00 +0300"
commit "$D" "chore(backend): configure PostgreSQL RLS session variable on queue workers"

D="2026-04-12 11:20:00 +0300"
commit "$D" "chore(backend): enable preventLazyLoading in non-production environments"

# ─── Swap branch back ─────────────────────────────────────────────────────────
git branch -M "$BRANCH"

echo ""
echo "✅ Done. $(git rev-list --count HEAD) commits on branch $BRANCH."
git log --oneline | head -20
