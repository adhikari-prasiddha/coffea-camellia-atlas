# Coffea & Camellia — Coffee & Tea Encyclopedia, Agronomy Atlas & Health Lab

A zero-budget, production-ready Next.js App Router + TypeScript + Tailwind CSS + Supabase application covering:

1. **Botanical Family, Species & Caffeine Matrix (`/`, `/taxonomy`)** — Compare *Rubiaceae* (*Coffea arabica*, *Robusta*, *Liberica*, *Excelsa*) and *Theaceae* (*Camellia sinensis* cultivars) side-by-side.
2. **Interactive Global Origin & Terroir Atlas (`/origins`)** — OpenStreetMap + Leaflet world atlas with elevation, temperature, and tasting-note filters, Recharts sensory radar charts, and climate-altitude health benefits.
3. **Seed-to-Cup Agronomy Lifecycle (`/seed-to-cup`)** — Interactive 6-stage stepper spanning soil pH, nursery grafting, selective vs. strip harvesting, Washed/Natural/Honey/Wet-Hulled processing, hermetic freight (`10.5%–11.8%` moisture, `<0.60 aw`), and storage protocols.
4. **Precision Brew & Culinary Ratio Scaler (`/brew-and-recipes`)** — Scale 16 preparations by servings or target volume across 4 species mixes (`100% Arabica`, `70/30 Blend`, `100% Robusta`, `Swiss Water Decaf`).
5. **Health-Aware Consumption & Caffeine Calculator (`/health-calculator`)** — Deterministic multi-condition ruleset across 9 clinical profiles, brew-method alerts, safe gram ratios, and 24-hour caffeine clearance curves.

---

## 3-Step Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **(Optional) Configure Supabase PostgreSQL:**
   - Create a free project at [supabase.com](https://supabase.com).
   - Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor to create all 5 RLS-protected tables and seed starter data.
   - Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. *(If omitted, the app seamlessly runs on `lib/fallback-data.ts`.)*

3. **Run locally:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).
