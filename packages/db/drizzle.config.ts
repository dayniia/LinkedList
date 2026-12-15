import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// The .env file lives in the project root, two folders up from packages/db
config({ path: "../../.env" });

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("DATABASE_URL is not set. Check the .env file in the project root.");
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/schema.ts",
  out: "./drizzle",
  dbCredentials: { url },
});
