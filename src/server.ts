import { Server } from "http";
import app from "./app";
import { env } from "./core/config/env.config";
import db from "./core/lib/prisma";
import { redisService } from "./core/services/redis.service";

const PORT = env.PORT || 5015;
let server: Server | undefined;
let isShuttingDown = false;

async function initServices() {
  await db.init();
  console.log("Database initialized");
  await redisService.healthCheck();
}

async function bootstrap() {
  try {
    console.log(`${env.NODE_ENV} starting...`);
    await initServices();

    server = app.listen(PORT, () => {
      console.log(`${env.SERVICE_NAME} running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error(`Failed to start ${env.SERVICE_NAME}:`, err);
    process.exit(1);
  }
}

async function gracefulShutdown(signal: string, exitCode = 0) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`\n${signal} received. Initiating graceful shutdown...`);

  const shutdownTimeout = setTimeout(() => {
    console.error("Graceful shutdown timed out. Force exiting.");
    process.exit(1);
  }, 10000);

  try {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server!.close((err) => (err ? reject(err) : resolve()));
      });
      console.log("HTTP server closed");
    }

    await Promise.all([db.disconnect(), redisService.disconnect()]);
    console.log("Database and Redis closed safely");

    clearTimeout(shutdownTimeout);
    process.exit(exitCode);
  } catch (err) {
    console.error("Error during shutdown:", err);
    clearTimeout(shutdownTimeout);
    process.exit(1);
  }
}

process.on("SIGTERM", () => gracefulShutdown("SIGTERM", 0));
process.on("SIGINT", () => gracefulShutdown("SIGINT", 0));

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
  gracefulShutdown("unhandledRejection", 1);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
  gracefulShutdown("uncaughtException", 1);
});

bootstrap();