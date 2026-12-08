# Chirag Casting

Precision Metal Casting & Machinery Parts Manufacturing | RIICO Industrial Area, Ajitgarh, Sikar, Rajasthan.

- Domain: `https://chiragcasting.com`
- Established: 2018
- Led by: Manoj Kumar Saini

## Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons
- **3D CAD Viewer:** Three.js PBR metallic component inspector (Multi-Groove Pulley, CI Split Flywheel, Machined Drive Hub)
- **Backend & Client Upload Portal (`/admin`):** Supabase (PostgreSQL + Auth + Storage) + Web3Forms email relay

## Local Setup
```bash
npm install
cp .env.example .env
npm run dev
```

## Backend & Client Product Portal Setup (Supabase Free Tier)
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run `supabase/schema.sql`.
3. Create an admin user in **Authentication -> Users** (for Manoj Kumar Saini).
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env` (and your hosting provider environment variables).
5. Sign in at `/admin` and click **Import Default 14 Products** once to populate the initial catalog, then add/edit products and photos directly from any mobile or laptop browser.
