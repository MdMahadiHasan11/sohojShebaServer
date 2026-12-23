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
  PORT: num({ default: 5010 }),
  SERVICE_NAME: str({ default: "SohojSeba" }),
  DATABASE_URL: url(),
  REDIS_URL: url(),
  FRONTEND_URL: url({ default: "http://localhost:3000" }),
  // ALLOWED_ORIGINS: str({ default: "" }),

  // Auth & Security
  SALT_ROUND: num({ default: 10 }),
  JWT_SECRET: str(),
  EXPIRES_IN: str({ default: "7d" }),
  REFRESH_TOKEN_SECRET: str(),
  REFRESH_TOKEN_EXPIRES_IN: str({ default: "30d" }),
  RESET_PASS_TOKEN: str({ default: "" }),
  RESET_PASS_TOKEN_EXPIRES_IN: str({ default: "15m" }),
  RESET_PASS_LINK: str({ default: "" }),

  // AI / Payments
  OPENROUTER_API_KEY: str({ default: "" }),
  STRIPE_SECRET_KEY: str({ default: "" }),
  STRIPE_WEBHOOK_SECRET: str({ default: "" }),

  // Email / SMTP
  EMAIL: str({ default: "" }),
  APP_PASS: str({ default: "" }),
  SMTP_HOST: str({ default: "" }),
  SMTP_PORT: num({ default: 587 }),
  SMTP_USER: str({ default: "" }),
  SMTP_PASS: str({ default: "" }),
  SMTP_FROM: str({ default: "" }),

  // Cloudinary
  CLOUDINARY_CLOUD_NAME: str({ default: "" }),
  CLOUDINARY_API_KEY: str({ default: "" }),
  CLOUDINARY_API_SECRET: str({ default: "" }),

  // SSLCommerz
  SSL_STORE_ID: str({ default: "" }),
  SSL_STORE_PASS: str({ default: "" }),
  SSL_PAYMENT_API: str({ default: "" }),
  SSL_VALIDATION_API: str({ default: "" }),
  SSL_SUCCESS_FRONTEND_URL: str({ default: "" }),
  SSL_FAIL_FRONTEND_URL: str({ default: "" }),
  SSL_CANCEL_FRONTEND_URL: str({ default: "" }),
  SSL_SUCCESS_BACKEND_URL: str({ default: "" }),
  SSL_FAIL_BACKEND_URL: str({ default: "" }),
  SSL_CANCEL_BACKEND_URL: str({ default: "" }),
  SSL_IPN_URL: str({ default: "" }),

  // Google OAuth
  GOOGLE_CALLBACK_URL: str({ default: "" }),
  GOOGLE_CLINT_ID: str({ default: "" }),
  GOOGLE_CLINT_SECRET: str({ default: "" }),
});

export type Env = typeof env;
