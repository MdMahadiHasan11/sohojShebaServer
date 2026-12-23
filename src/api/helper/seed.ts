import * as bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";
import db from "../../core/lib/prisma";
import { env } from "../../core/config/env.config";

const seedSuperAdmin = async (): Promise<void> => {
  const existingAdmin = await db.prisma.user.findFirst({
    where: {
      role: UserRole.ADMIN,
    },
  });

  if (existingAdmin) {
    console.log("Super admin already exists!");
    return;
  }

  const saltRounds = Number(env.SALT_ROUND) || 10;
  const plainPassword = env.SUPER_ADMIN_PASSWORD || "123456";
  const email = env.SUPER_ADMIN_EMAIL || "admin@gmail.com";
  const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);

  const superAdminData = await db.prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      role: UserRole.ADMIN,
      admin: {
        create: {
          name: "Admin",
          contactNumber: "01234567890",
        },
      },
    },
  });

  console.log("Super Admin Created Successfully!", superAdminData.id);
};

export default seedSuperAdmin;