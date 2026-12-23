import { z } from "zod";
import { BaseValidator } from "../../../core/base/base.validator";

const optionalProfilePhoto = z
  .union([z.string().url("Invalid image URL"), z.literal(""), z.null()])
  .optional()
  .transform((val) => (val === "" ? undefined : val));

export class UserValidators extends BaseValidator {
  static listUsers = z.object({
    query: this.pagination(["email"]).safeExtend({
      isDeleted: z
        .string()
        .transform((val) => val === "true")
        .default(false),
      searchIn: z
        .string()
        .transform((val) => val.split(","))
        .default(["email"]),
    }),
  });

  static createPatientSchema = z.object({
    body: z.object({
      password: z.string().min(6, "Password must be at least 6 characters"),
      patient: z.object({
        name: z.string().trim().min(1, "Name is required"),
        email: z.string().trim().email("Invalid email format"),
        profilePhoto: optionalProfilePhoto,
        contactNumber: z.string().trim().optional().nullable(),
        address: z.string().trim().optional().nullable(),
      }),
    }),
  });
}

export type UserListQuery = z.infer<typeof UserValidators.listUsers>;
export type CreatePatientInput = z.infer<typeof UserValidators.createPatientSchema>;