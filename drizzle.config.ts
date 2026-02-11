import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Load .env.local so POSTGRES_URL is set when running drizzle-kit (db:push, etc.)
config({ path: ".env.local" });

export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.POSTGRES_URL!,
  },
});
