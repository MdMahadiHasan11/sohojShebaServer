import * as dotenv from "dotenv";
import { cleanEnv, makeValidator, num, str, url } from "envalid";
import fs from "fs";
import path from "path";

function loadEnvFile() {
  dotenv.config();

  const nodeEnv = process.env.NODE_ENV || "development";
  const envFileName = `.env.${nodeEnv}`;
  const envPath = path.join(process.cwd(), envFileName);

  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath, override: true });
    console.log(`Loaded env file: ${envFileName}`);
  } else {
    console.warn(`${envFileName} not found. Using default .env`);
  }
}

loadEnvFile();

export const env = cleanEnv(process.env, {
  NODE_ENV: str({
    choices: ["development", "test", "staging", "production"],
    default: "development",
  }),
  DATABASE_URL: str(),
  PORT: num({ default: 5010 }),
  SERVICE_NAME:str(),
  REDIS_URL: str(),
  // ALLOWED_ORIGINS: str(),
});

export type Env = typeof env;
