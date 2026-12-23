import cuid from "cuid";
import { AppError, ErrorThrower } from "../errors/errors";
import db from "../lib/prisma";
import { redisService } from "../services/redis.service";

export abstract class BaseService {
  protected readonly db = db.prisma;
  protected readonly cache = redisService;
  protected serviceName: string = this.constructor.name;
  
  async getWithCache<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl = 3600,
  ): Promise<T> {
    const cached = await this.cache.get<T>(key);
    if (cached) return cached;

    const freshData = await fetcher();
    await this.cache.set(key, freshData, { ttl });
    return freshData;
  }

  appError = AppError;
  throwNotFound = ErrorThrower.notFound;
  throwValidation = ErrorThrower.validation;
  throwUnHandle = ErrorThrower.unhandled;
  throwUnauthorized = ErrorThrower.unauthorized;
}