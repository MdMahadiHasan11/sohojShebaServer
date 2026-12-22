import { Prisma } from "@prisma/client";
import httpStatus from "http-status";

export interface IErrorResponse {
  statusCode: number;
  message: string;
  errorDetails: unknown;
}

export const handlePrismaError = (err: unknown): IErrorResponse | null => {
  // Prisma Known Request Errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case "P2002": {
        const target = Array.isArray(err.meta?.target)
          ? err.meta.target[0]
          : err.meta?.target;
        return {
          statusCode: httpStatus.CONFLICT,
          message: `${target || "Field"} already exists`,
          errorDetails: err.meta,
        };
      }

      case "P2003":
        return {
          statusCode: httpStatus.BAD_REQUEST,
          message: "Foreign key constraint failed",
          errorDetails: err.meta,
        };

      case "P2025":
        return {
          statusCode: httpStatus.NOT_FOUND,
          message: "No record found",
          errorDetails: {
            cause: err.meta?.cause || "The requested record does not exist",
          },
        };

      case "P1000":
        return {
          statusCode: httpStatus.BAD_GATEWAY,
          message: "Database authentication failed",
          errorDetails: err.meta,
        };

      default:
        return {
          statusCode: httpStatus.INTERNAL_SERVER_ERROR,
          message: "Database operation failed",
          errorDetails: { code: err.code, meta: err.meta },
        };
    }
  }

  // Prisma Validation Error
  if (err instanceof Prisma.PrismaClientValidationError) {
    return {
      statusCode: httpStatus.BAD_REQUEST,
      message: "Invalid query / validation error",
      errorDetails: err.message,
    };
  }

  return null;
};