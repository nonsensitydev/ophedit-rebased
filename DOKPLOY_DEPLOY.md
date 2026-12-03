# Deploying OPH2025-Edit on Dokploy (Nixpacks + Self-Hosted Supabase)

This app is now **100% Supabase** (PostgreSQL + Supabase Auth + Supabase Storage) and configured for **Dokploy Nixpacks**.

## 1. Initialize Your Dokploy Supabase Database & Storage
1. Open your self-hosted **Supabase Studio** on Dokploy.
2. Go to **SQL Editor** and run the entire script in `supabase/schema.sql`.
   - Creates tables: `users`, `organizations`, `clubs`, `programs`, `gifted`, `reviews`
   - Adds the `auth.users` → `public.users` signup trigger
   - Creates the public `oph-media` Storage bucket (replaces Imgur)
3. Enable **Google OAuth** in your Dokploy Supabase Auth (GoTrue) environment:
   - Set `GOTRUE_EXTERNAL_GOOGLE_ENABLED=true`
   - Set `GOTRUE_EXTERNAL_GOOGLE_CLIENT_ID` & `GOTRUE_EXTERNAL_GOOGLE_SECRET`
   - Set `GOTRUE_SITE_URL=https://your-app-domain.com`
   - Add `https://your-app-domain.com/auth/callback` to `GOTRUE_URI_ALLOW_LIST` (Additional Redirect URLs)
   - In Google Cloud Console, set Authorized Redirect URI to `https://your-supabase-domain.com/auth/v1/callback`

## 2. Deploy the App in Dokploy (Nixpacks)
1. Create a new **Application** in Dokploy pointing to this repository.
2. Select **Build Type: Nixpacks** (it automatically picks up `nixpacks.toml`).
3. Set **Environment Variables** in Dokploy (both Build-time and Runtime for `NEXT_PUBLIC_*`!):
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://your-supabase-domain.com`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `<your anon key>`
   - `SUPABASE_SERVICE_ROLE_KEY` = `<your service role key>`
   - `SUPABASE_STORAGE_BUCKET` = `oph-media`
   - `NEXT_PUBLIC_URL` = `https://your-app-domain.com`
   - `NEXT_PUBLIC_SECRET_LINK` = `/`
4. Under **Domains**, attach your domain and point port to `3000`.
5. Optional Healthcheck Path: `/api/health`
6. Click **Deploy**.

> **Important for Next.js + Nixpacks**: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are inlined into the browser bundle at build time, so make sure they are available during the Dokploy build phase (Dokploy passes application env vars to Nixpacks builds by default).

## 3. Seed All Clubs / Organizations / Programs / Gifted
After the first deploy (or from your local machine with `.env` set), seed all pre-defined entity keys once:
```bash
npm run db:seed
```
You can run this inside the Dokploy container terminal (**Terminal** tab in Dokploy) or locally.

## 4. Promote Yourself to TUCMC Admin
Sign in once with Google, then in Supabase Studio → **Table Editor → `users`** (or SQL Editor), set `tucmc = true` for your account:
```sql
update public.users set tucmc = true where email = 'your-email@student.triamudom.ac.th';
```
