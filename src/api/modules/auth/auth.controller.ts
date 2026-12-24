import { Request, Response } from "express";
import { AuthServices } from "./auth.service";
import httpStatus from "http-status";

import ApiError from "../../errors/ApiError";
import { jwtHelpers } from "../../helper/jwtHelper";
import { Secret } from "jsonwebtoken";
import { User } from "@prisma/client";
import catchAsync from "../../../core/shared/catchAsync";
import { env } from "../../../core/config/env.config";
import sendResponse from "../../../core/shared/sendResponse";

const convertExpiresInToMilliseconds = (expiresIn: string): number => {
  const unit = expiresIn.slice(-1);
  const value = parseInt(expiresIn.slice(0, -1));

  switch (unit) {
    case "y":
      return value * 365 * 24 * 60 * 60 * 1000;
    case "M":
      return value * 30 * 24 * 60 * 60 * 1000;
    case "w":
      return value * 7 * 24 * 60 * 60 * 1000;
    case "d":
      return value * 24 * 60 * 60 * 1000;
    case "h":
      return value * 60 * 60 * 1000;
    case "m":
      return value * 60 * 1000;
    case "s":
      return value * 1000;
    default:
      return 1000 * 60 * 60;
  }
};

const loginUser = catchAsync(async (req: Request, res: Response) => {
  const accessTokenExpiresIn = env.EXPIRES_IN as string;
  const refreshTokenExpiresIn = env.REFRESH_TOKEN_EXPIRES_IN as string;

  // convert accessTokenExpiresIn to milliseconds
  let accessTokenMaxAge = 0;
  const accessTokenUnit = accessTokenExpiresIn.slice(-1);
  const accessTokenValue = parseInt(accessTokenExpiresIn.slice(0, -1));
  if (accessTokenUnit === "y") {
    accessTokenMaxAge = accessTokenValue * 365 * 24 * 60 * 60 * 1000;
  } else if (accessTokenUnit === "M") {
    accessTokenMaxAge = accessTokenValue * 30 * 24 * 60 * 60 * 1000;
  } else if (accessTokenUnit === "w") {
    accessTokenMaxAge = accessTokenValue * 7 * 24 * 60 * 60 * 1000;
  } else if (accessTokenUnit === "d") {
    accessTokenMaxAge = accessTokenValue * 24 * 60 * 60 * 1000;
  } else if (accessTokenUnit === "h") {
    accessTokenMaxAge = accessTokenValue * 60 * 60 * 1000;
  } else if (accessTokenUnit === "m") {
    accessTokenMaxAge = accessTokenValue * 60 * 1000;
  } else if (accessTokenUnit === "s") {
    accessTokenMaxAge = accessTokenValue * 1000;
  } else {
    accessTokenMaxAge = 1000 * 60 * 60;
  }

  // convert refreshTokenExpiresIn to milliseconds
  let refreshTokenMaxAge = 0;
  const refreshTokenUnit = refreshTokenExpiresIn.slice(-1);
  const refreshTokenValue = parseInt(refreshTokenExpiresIn.slice(0, -1));
  if (refreshTokenUnit === "y") {
    refreshTokenMaxAge = refreshTokenValue * 365 * 24 * 60 * 60 * 1000;
  } else if (refreshTokenUnit === "M") {
    refreshTokenMaxAge = refreshTokenValue * 30 * 24 * 60 * 60 * 1000;
  } else if (refreshTokenUnit === "w") {
    refreshTokenMaxAge = refreshTokenValue * 7 * 24 * 60 * 60 * 1000;
  } else if (refreshTokenUnit === "d") {
    refreshTokenMaxAge = refreshTokenValue * 24 * 60 * 60 * 1000;
  } else if (refreshTokenUnit === "h") {
    refreshTokenMaxAge = refreshTokenValue * 60 * 60 * 1000;
  } else if (refreshTokenUnit === "m") {
    refreshTokenMaxAge = refreshTokenValue * 60 * 1000;
  } else if (refreshTokenUnit === "s") {
    refreshTokenMaxAge = refreshTokenValue * 1000;
  } else {
    refreshTokenMaxAge = 1000 * 60 * 60 * 24 * 30; // default 30 days
  }
  const result = await AuthServices.loginUser(req.body);
  const { refreshToken, accessToken } = result;
  res.cookie("accessToken", accessToken, {
    secure: true,
    httpOnly: true,
    sameSite: "none",
    maxAge: accessTokenMaxAge,
  });
  res.cookie("refreshToken", refreshToken, {
    secure: true,
    httpOnly: true,
    sameSite: "none",
    maxAge: refreshTokenMaxAge,
  });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Logged in successfully!",
    data: {
      needPasswordChange: result.needPasswordChange,
    },
  });
});

const googleCallBack = catchAsync(async (req: Request, res: Response) => {
  const accessTokenExpiresIn = env.EXPIRES_IN as string;
  const refreshTokenExpiresIn = env.REFRESH_TOKEN_EXPIRES_IN as string;

  const accessTokenMaxAge =
    convertExpiresInToMilliseconds(accessTokenExpiresIn);
  const refreshTokenMaxAge = convertExpiresInToMilliseconds(
    refreshTokenExpiresIn,
  );

  let redirectTo = req.query.state ? (req.query.state as string) : "";
  console.log({ redirectTo });
  if (redirectTo.startsWith("/")) {
    redirectTo = redirectTo.slice(1);
  }

  const userData = req.user as User | undefined;
  if (!userData) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User not found");
  }

  const accessToken = jwtHelpers.generateToken(
    {
      email: userData.email,
      role: userData.role,
    },
    env.JWT_SECRET as Secret,
    accessTokenExpiresIn,
  );

  const refreshToken = jwtHelpers.generateToken(
    {
      email: userData.email,
      role: userData.role,
    },
    env.REFRESH_TOKEN_SECRET as Secret,
    refreshTokenExpiresIn,
  );

  const cookieDomain = env.COOKIE_DOMAIN || undefined;

  res.cookie("accessToken", accessToken, {
    secure: true,
    httpOnly: true,
    sameSite: "none",
    path: "/",
    maxAge: accessTokenMaxAge,
    ...(cookieDomain ? { domain: cookieDomain } : {}),
  });

  res.cookie("refreshToken", refreshToken, {
    secure: true,
    httpOnly: true,
    sameSite: "none",
    path: "/",
    maxAge: refreshTokenMaxAge,
    ...(cookieDomain ? { domain: cookieDomain } : {}),
  });

  const frontendUrl = (env.FRONTEND_URL || "").replace(/\/+$/, "");
  const finalPath = redirectTo || "dashboard";

  const useQueryFallback = !cookieDomain;

  if (useQueryFallback) {
    const callbackUrl = new URL(`${frontendUrl}/login`);
    callbackUrl.searchParams.set("accessToken", accessToken);
    callbackUrl.searchParams.set("refreshToken", refreshToken);
    callbackUrl.searchParams.set("redirectTo", finalPath);
    return res.redirect(callbackUrl.toString());
  }

  return res.redirect(`${frontendUrl}/${finalPath}`);
});

const refreshToken = catchAsync(async (req: Request, res: Response) => {
  const { refreshToken } = req.cookies;
  /*
  EXPIRES_IN=7d 

REFRESH_TOKEN_EXPIRES_IN=1y 
  */
  const accessTokenExpiresIn = env.EXPIRES_IN as string;
  const refreshTokenExpiresIn = env.REFRESH_TOKEN_EXPIRES_IN as string;

  const accessTokenMaxAge =
    convertExpiresInToMilliseconds(accessTokenExpiresIn);
  const refreshTokenMaxAge = convertExpiresInToMilliseconds(
    refreshTokenExpiresIn,
  );

  const result = await AuthServices.refreshToken(refreshToken);
  res.cookie("accessToken", result.accessToken, {
    secure: true,
    httpOnly: true,
    sameSite: "none",
    maxAge: accessTokenMaxAge,
  });

  res.cookie("refreshToken", result.refreshToken, {
    secure: true,
    httpOnly: true,
    sameSite: "none",
    maxAge: refreshTokenMaxAge,
  });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Access token genereated successfully!",
    data: {
      message: "Access token genereated successfully!",
    },
  });
});

const changePassword = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const user = req.user;

    const result = await AuthServices.changePassword(user, req.body);

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Password Changed successfully",
      data: result,
    });
  },
);

const forgotPassword = catchAsync(async (req: Request, res: Response) => {
  await AuthServices.forgotPassword(req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Check your email!",
    data: null,
  });
});

const resetPassword = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    // Extract token from Authorization header (remove "Bearer " prefix)
    const authHeader = req.headers.authorization;
    console.log({ authHeader });
    const token = authHeader ? authHeader.replace("Bearer ", "") : null;
    const user = req.user; // Will be populated if authenticated via middleware

    await AuthServices.resetPassword(token, req.body, user);

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Password Reset!",
      data: null,
    });
  },
);

const setPassword = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const user = req.user;
    const password = req.body.newPassword;
    const result = await AuthServices.setPassword(user, password);

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Password set successfully",
      data: result,
    });
  },
);

const getMe = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const user = req.cookies;

    const result = await AuthServices.getMe(user);

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "User retrieved successfully",
      data: result,
    });
  },
);

export const AuthController = {
  loginUser,
  refreshToken,
  changePassword,
  resetPassword,
  forgotPassword,
  setPassword,
  getMe,
  googleCallBack,
};
