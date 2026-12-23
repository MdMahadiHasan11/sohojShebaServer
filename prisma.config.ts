import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { defineConfig, env } from "prisma/config";

const nodeEnv = process.env.NODE_ENV || "development";
const envFile = path.join(process.cwd(), `.env.${nodeEnv}`);

dotenv.config(); // fallback .env
if (fs.existsSync(envFile)) {
  dotenv.config({ path: envFile, override: true });
}

export default defineConfig({
  schema: "./prisma/schema",
  migrations: {
    path: "./prisma/schema/migrations",
    seed: "npx tsx src/core/database/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});