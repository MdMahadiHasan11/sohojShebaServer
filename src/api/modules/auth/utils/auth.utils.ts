import bcrypt from "bcryptjs";
import crypto from "crypto";
import { AppError, ErrorThrower } from "../../../../core/errors/errors";

class AuthUtils {
  /**
   * Bcrypt hash password
   */
  static async hashPassword(password: string): Promise<string> {
    try {
      return await bcrypt.hash(password, 10);
    } catch {
      throw new AppError(
        "Password hashing failed",
        500,
        true,
        undefined,
        "PASSWORD_HASH_ERROR",
      );
    }
  }

  /**
   * Compare password
   */
  static async comparePassword(
    plainPassword: string,
    hashedPassword: string,
  ): Promise<boolean> {
    const isMatch = await bcrypt.compare(plainPassword, hashedPassword);

    if (!isMatch) {
      ErrorThrower.unauthorized("Invalid credentials");
    }
    return isMatch;
  }
}

export default AuthUtils;
