import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import "dotenv/config";
import { Pool } from "pg";

const globalForDb = globalThis as unknown as { db?: Database };

export class Database {
  public readonly prisma: PrismaClient;
  private readonly pool: Pool;
  private isInitialized = false;

  constructor() {
    const databaseUrl = process.env.DATABASE_URL;

    if (!databaseUrl) {
      throw new Error("DATABASE_URL is missing in environment variables");
    }

    const isProduction = process.env.NODE_ENV === "production";

    this.pool = new Pool({
      connectionString: databaseUrl,
      max: isProduction ? 20 : 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });

    const adapter = new PrismaPg(this.pool);

    this.prisma = new PrismaClient({
      adapter,
      log: isProduction ? ["error", "warn"] : ["query", "error", "warn"],
    });
  }

  public async init(): Promise<void> {
    if (this.isInitialized) return;

    await this.connect();

    const isHealthy = await this.healthCheck();
    if (!isHealthy) {
      throw new Error("Database health check failed during initialization");
    }

    this.isInitialized = true;
  }

  public async connect(): Promise<void> {
    await this.prisma.$connect();
  }

  public async disconnect(): Promise<void> {
    await this.prisma.$disconnect();
    await this.pool.end();
    this.isInitialized = false;
  }

  public async healthCheck(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}

export const db = globalForDb.db ?? new Database();

if (process.env.NODE_ENV !== "production") {
  globalForDb.db = db;
}

export default db;