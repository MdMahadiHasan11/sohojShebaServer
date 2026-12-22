import { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import { env } from "../../../core/config/env.config";

// import { handlePrismaError } from "./handlePrismaError";
// 🔐 Sanitize sensitive error
const sanitizeError = (error: any) => {
  if (env.NODE_ENV === "production") {
    return {
      message: error?.message || "Something went wrong",
      details: null,
    };
  }
  return error;
};

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  _next: NextFunction,
) => {
  let statusCode = err.statusCode || httpStatus.INTERNAL_SERVER_ERROR;
  let message = err.message || "Something went wrong!";
  let errorDetails: any = err;

  // =========================
  // ✅ Prisma Errors (Comment out if not using Prisma)
  // =========================
  // const prismaError = handlePrismaError(err);
  // if (prismaError) {
  //   statusCode = prismaError.statusCode;
  //   message = prismaError.message;
  //   errorDetails = prismaError.errorDetails;
  // }

  // =========================
  // ✅ Axios Error
  // =========================
  if (err.isAxiosError) {
    statusCode = err.response?.status || httpStatus.BAD_GATEWAY;
    message =
      err.response?.data?.message || err.message || "External service error";
    errorDetails = err.response?.data || null;
  }

  // 🪵 Logging
  console.error("[ERROR]", {
    statusCode,
    message,
    path: req.originalUrl,
    method: req.method,
    error: err,
  });

  // 🔐 Sanitize
  const sanitizedError = sanitizeError(errorDetails);

  // 📤 Response
  res.status(statusCode).json({
    success: false,
    message,
    ...(env.NODE_ENV !== "production" && {
      error: sanitizedError,
      stack: err.stack,
    }),
  });
};

export default globalErrorHandler;