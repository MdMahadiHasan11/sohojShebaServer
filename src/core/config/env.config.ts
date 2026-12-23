import * as dotenv from "dotenv";
import { cleanEnv, num, str, url } from "envalid";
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
  DATABASE_URL: url(),
  PORT: num({ default: 5010 }),
  SERVICE_NAME: str(),
  REDIS_URL: url(),
  // ALLOWED_ORIGINS: str(),
  CLOUDINARY_CLOUD_NAME: str(),
  CLOUDINARY_API_KEY: str(),
  CLOUDINARY_API_SECRET: str(),

//
  // Authentication
  // JWT_ACCESS_SECRET: str(),
  // JWT_REFRESH_SECRET: str(),

  // OTP_EXPIRES_IN: num({ default: 5 }),
  // JWT_EXPIRATION: str({ default: "7d" }),
  // JWT_ACCESS_EXPIRATION: str({ default: "7d" }),
  // JWT_REFRESH_EXPIRATION: str({ default: "30d" }),
});

export type Env = typeof env;