/**
 * One-off: add logo_url column to companies if missing.
 * Run: npx tsx scripts/add-logo-url.ts
 */
import "dotenv/config";
import { config } from "dotenv";
import { Pool } from "pg";

config({ path: ".env.local" });

const url = process.env.POSTGRES_URL;
if (!url) {
  console.error("POSTGRES_URL not set");
  process.exit(1);
}

const pool = new Pool({ connectionString: url });

async function main() {
  await pool.query(`
    ALTER TABLE companies
    ADD COLUMN IF NOT EXISTS logo_url TEXT;
  `);
  await pool.query(`
    ALTER TABLE companies
    ADD COLUMN IF NOT EXISTS signature_image_url TEXT;
  `);
  console.log("Columns companies.logo_url and companies.signature_image_url ensured.");
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
