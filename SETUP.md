# Campus Crave — Full-Stack Setup Guide

## 1. Supabase Setup
1. Create a new Supabase project.
2. Open the **SQL Editor** in Supabase and run the migrations in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_and_storage.sql`
   - `supabase/migrations/003_seed_rgipt.sql`
3. Copy your Project URL, Anon Key, and Service Role Key from **Project Settings → API**.

## 2. Backend API (`/server`)
1. Copy `server/.env.example` to `server/.env` and fill in:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` (keep secret; backend only)
2. Start the API server:
   ```bash
   cd server
   npm install
   npm run dev
   ```
   The API runs on `http://localhost:4000` (health check: `GET /api/health`).

## 3. Frontend (`/`)
1. Copy `.env.example` to `.env` and fill in:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_API_URL=http://localhost:4000`
2. Start the frontend:
   ```bash
   npm install
   npm run dev
   ```
   *(If `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are left blank, the app runs in local demo mode.)*

## 4. Promoting an Admin Account
Sign up normally via the app, then promote that account in Supabase SQL Editor:
```sql
UPDATE public.profiles SET role = 'admin' WHERE email = 'admin@rgipt.ac.in';
```
