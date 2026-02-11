# Invoices — Tunisian E-Invoicing

A compliant Tunisian electronic invoicing (e-invoice) platform: create invoices, generate TEIF XML, and manage submission to TTN.

## Features

- **Auth**: Register, login (NextAuth)
- **Company**: Tax ID, address, VAT
- **Customers & products**: CRUD with tax IDs and VAT rates
- **Invoices**: Draft → TEIF XML generated → (sign & submit to TTN in production)
- **PDF**: Print-ready invoice view with optional TTN reference
- **Database**: PostgreSQL via Drizzle ORM (Vercel Postgres–ready)

## Tech stack

- Next.js 14 (App Router)
- TypeScript, Tailwind CSS
- Drizzle ORM + Vercel Postgres
- NextAuth (credentials)

## Local setup

1. **Clone and install**

   ```bash
   npm install
   ```

2. **Environment**

   Copy `.env.example` to `.env.local` and set:

   - `POSTGRES_URL` — Same PostgreSQL server as Java backend (`application.properties`): **postgres** / **marmouri** @ **localhost:5432**; use database **facture** for this app (e.g. `postgres://postgres:marmouri@localhost:5432/facture`)
   - `NEXTAUTH_URL` — `http://localhost:3000` for local
   - `NEXTAUTH_SECRET` — random string (e.g. `openssl rand -base64 32`)

3. **Database**

   Push schema to your DB:

   ```bash
   npm run db:push
   ```

   (Optional) Create default admin user if no users exist:

   ```bash
   npm run db:seed
   ```

   Default admin: **admin@fatoora.tn** / **admin123**

4. **Run**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Deploy on Vercel

1. **Repo**

   Push this project to GitHub (or connect your repo in Vercel).

2. **Vercel project**

   - New Project → Import your repo
   - Framework: Next.js (auto-detected)

3. **Database**

   - In Vercel: Storage → Create Database → Postgres
   - Connect the project; this adds `POSTGRES_URL` to the project env.

4. **Env vars**

   In Project → Settings → Environment Variables add:

   - `NEXTAUTH_URL` = `https://your-app.vercel.app` (replace with your deployment URL)
   - `NEXTAUTH_SECRET` = a long random secret (e.g. from `openssl rand -base64 32`)

5. **Migrations**

   Either run migrations in a build step or use Vercel Postgres and run locally before deploy:

   ```bash
   npm run db:push
   ```

   Or add a custom build script that runs `db:push` before `next build` if you want migrations on deploy.

6. **Deploy**

   Deploy from the Vercel dashboard or by pushing to the linked branch.

## Project layout

- `src/app` — App Router pages and API routes
- `src/components` — UI and forms
- `src/lib` — DB schema, auth, TEIF generator, utils
- `drizzle.config.ts` — Drizzle Kit config for migrations

## Invoice flow

1. Create company (tax ID, address).
2. Add customers and products.
3. Create a draft invoice with line items.
4. **Confirm** → generates TEIF XML and stores it (status: `teif_generated`).
5. In production you would then sign with your certificate and submit to TTN; this repo focuses on the app and TEIF generation; signing and TTN integration are placeholders for your certificate and TTN API.

## License

MIT.
