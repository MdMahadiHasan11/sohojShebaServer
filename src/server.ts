import { Server } from "http";
import app from "./app";
import { env } from "./core/config/env.config";
import db from "./core/lib/prisma";
import seedSuperAdmin from "./api/helper/seed";

const PORT = Number(env.PORT) || 5015;
const SHUTDOWN_TIMEOUT_MS = 10_000;

let server: Server | undefined;
let isShuttingDown = false;

async function initServices(): Promise<void> {
  await db.init();
  console.log("Database initialized");

  try {
    console.log("Seeding super admin...");
    await seedSuperAdmin();
    console.log("Super admin seed completed");
  } catch (err) {
    console.error("Super admin seeding failed:", err);
  }
}

async function bootstrap(): Promise<void> {
  try {
    console.log(`${env.NODE_ENV} starting...`);
    await initServices();

    server = app.listen(PORT, () => {
      console.log(`${env.SERVICE_NAME} running on http://localhost:${PORT}`);
    });

    server.on("error", (err) => {
      console.error("HTTP server error:", err);
      gracefulShutdown("serverError", 1);
    });
  } catch (err) {
    console.error(`Failed to start ${env.SERVICE_NAME}:`, err);
    process.exit(1);
  }
}

async function gracefulShutdown(signal: string, exitCode = 0): Promise<void> {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`\n${signal} received. Initiating graceful shutdown...`);

  const shutdownTimeout = setTimeout(() => {
    console.error("Graceful shutdown timed out. Force exiting.");
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);

  shutdownTimeout.unref();

  try {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server!.close((err) => (err ? reject(err) : resolve()));
      });
      console.log("HTTP server closed");
    }

    await db.disconnect();
    console.log("Database closed safely");

    clearTimeout(shutdownTimeout);
    process.exit(exitCode);
  } catch (err) {
    console.error("Error during shutdown:", err);
    clearTimeout(shutdownTimeout);
    process.exit(1);
  }
}

process.on("SIGTERM", () => {
  void gracefulShutdown("SIGTERM", 0);
});

process.on("SIGINT", () => {
  void gracefulShutdown("SIGINT", 0);
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
  void gracefulShutdown("unhandledRejection", 1);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
  void gracefulShutdown("uncaughtException", 1);
});

void bootstrap();