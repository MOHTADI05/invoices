/**
 * Data initializer: creates default admin user if no users exist.
 * Run with: npm run db:seed
 * (Same idea as DataInitializer in Java: default admin@crmradis.com / admin123)
 */
import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import bcrypt from "bcryptjs";
import * as schema from "./schema";

const DEFAULT_ADMIN_EMAIL = "admin@fatoora.tn";
const DEFAULT_ADMIN_PASSWORD = "admin123";
const DEFAULT_ADMIN_NAME = "System Administrator";

async function run() {
  const connectionString = process.env.POSTGRES_URL;
  if (!connectionString) {
    console.error("POSTGRES_URL is not set. Create a .env with POSTGRES_URL (e.g. postgres://user:password@host:5432/facture)");
    process.exit(1);
  }

  const pool = new Pool({ connectionString });
  const db = drizzle(pool, { schema });

  const existing = await db.select().from(schema.users).limit(1);
  if (existing.length > 0) {
    console.log("Users already exist, skipping default admin creation.");
    await pool.end();
    return;
  }

  const passwordHash = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 12);
  await db.insert(schema.users).values({
    email: DEFAULT_ADMIN_EMAIL,
    passwordHash,
    name: DEFAULT_ADMIN_NAME,
  });
  console.log(`Default admin user created: ${DEFAULT_ADMIN_EMAIL} / ${DEFAULT_ADMIN_PASSWORD}`);
  await pool.end();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
