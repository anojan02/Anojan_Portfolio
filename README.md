# Anojan Rasalingam — Dynamic Engineering Portfolio & CMS

A full-stack, database-driven engineering portfolio and private Admin CMS built with **React, TypeScript, Vite, Tailwind CSS, TanStack Query, and Supabase**.

## Architecture Overview

```text
┌─────────────────────────┐       ┌─────────────────────────┐
│   Public Portfolio      │       │     Admin Dashboard     │
│  (apps/portfolio)       │       │     (apps/admin)        │
│  - Visitors/Recruiters  │       │  - Authenticated Admin  │
│  - Read-only published  │       │  - Full CRUD + Media    │
└───────────┬─────────────┘       └───────────┬─────────────┘
            │                                 │
            └───────────────┬─────────────────┘
                            ▼
            ┌───────────────────────────────┐
            │           Supabase            │
            │  - PostgreSQL + RLS Policies  │
            │  - Auth + admin_users Guard   │
            │  - Storage Buckets (Pub/Priv) │
            │  - Edge Function:             │
            │    submit-contact (Rate Limit)│
            └───────────────────────────────┘
```

## Project Structure

- `apps/portfolio/` — Public engineering portfolio (dark default + light theme, reduced-motion support, project search/filter, detail modals, CV preview/download, validated contact form, SEO/JSON-LD).
- `apps/admin/` — Private CMS dashboard (login, password reset, overview analytics, profile, skills/categories, tabbed project editor, education, experience, certificates, milestones, CV version manager, contact inbox, social links, site settings, media library, JSON backup).
- `packages/shared/` — Shared TypeScript types, Zod validation schemas, URL/file utilities, and Supabase client factory.
- `supabase/migrations/` — Idempotent PostgreSQL schema, strict RLS policies (`is_admin()`), and storage bucket policies.
- `supabase/seed.sql` — Authentic portfolio data migrated from `legacy/portfolio_Anojan_R.html`.
- `supabase/functions/submit-contact/` — Rate-limited, honeypot-protected contact submission Edge Function.
- `legacy/` — Backup of the original static HTML portfolio (`portfolio_Anojan_R.html`) and extracted `profile.jpg`.

## Local Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create `.env` in both `apps/portfolio/.env` and `apps/admin/.env` from their `.env.example` files:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-or-anon-key
VITE_PORTFOLIO_URL=http://localhost:5173
VITE_ADMIN_URL=http://localhost:5174
```

### 3. Run Locally
```bash
# Public Portfolio (http://localhost:5173)
npm run dev:portfolio

# Admin Dashboard (http://localhost:5174)
npm run dev:admin
```

## Supabase Setup (Step-by-Step)

1. **Create Project**: Create a free project at [supabase.com](https://supabase.com).
2. **Apply Migrations**: In Supabase SQL Editor (or via Supabase CLI `supabase db push`), run in order:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_rls_policies.sql`
   - `supabase/migrations/0003_storage_buckets.sql`
3. **Seed Existing Portfolio Content**: Run `supabase/seed.sql` in the SQL Editor.
4. **Create the First Administrator**:
   - In Supabase Dashboard → **Authentication → Users**, create your admin user (disable public signups in **Authentication → Providers → Email**).
   - Copy the user's UUID and insert it into `public.admin_users`:
     ```sql
     INSERT INTO public.admin_users (user_id, email, full_name, role, is_active)
     VALUES ('YOUR-AUTH-USER-UUID', 'anojrasan02@gmail.com', 'Anojan Rasalingam', 'super_admin', true);
     ```
5. **Deploy Contact Edge Function (Optional but Recommended for Rate Limiting)**:
   ```bash
   supabase functions deploy submit-contact
   ```
6. **Configure Auth Redirect URLs**: In Supabase → **Authentication → URL Configuration**, add your production admin URL (e.g. `https://anojan-admin.vercel.app/reset-password`).

## Vercel Deployment (Two Independent Apps)

1. Push this repository to GitHub.
2. In Vercel, create **Project 1 (Public Portfolio)**:
   - Root Directory: `apps/portfolio`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Env Vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_PORTFOLIO_URL`, `VITE_ADMIN_URL`
3. In Vercel, create **Project 2 (Admin Dashboard)**:
   - Root Directory: `apps/admin`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Env Vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_PORTFOLIO_URL`, `VITE_ADMIN_URL`

## Scripts & Testing

```bash
npm run typecheck   # TypeScript checks across shared, portfolio, and admin
npm run lint        # ESLint across portfolio and admin
npm run test        # Vitest unit & component tests
npm run build       # Production Vite builds for both apps
```

## Security Notes

- `admin_users` allowlist + `public.is_admin()` RLS enforces that authenticated non-admin users cannot read private tables or mutate portfolio content.
- `resume_versions` enforces at most one active published CV via a unique partial index (`idx_resume_single_active`). Inactive CVs remain private.
- `contact_messages` cannot be read, updated, or deleted by anonymous or non-admin users.
- Never commit `.env` files or `SUPABASE_SERVICE_ROLE_KEY`.
