import { User } from "@prisma/client";
import bcrypt from "bcryptjs";
import { PaginationResult } from "../../../common/interfaces";
import { BaseService } from "../../../core/base/base.service";
import { AppError } from "../../../core/errors/errors";
import { UserRepository } from "./user.repository";
import { CreatePatientInput, UserListQuery } from "./user.validator";
import AuthUtils from "../auth/utils/auth.utils";

export class UserService extends BaseService {
  private readonly repository: UserRepository;

  constructor() {
    super();
    this.repository = new UserRepository();
    this.serviceName = "UserService";
  }

  async getAllUsers(
    query: UserListQuery["query"],
  ): Promise<PaginationResult<User>> {
    try {
      return await this.repository.getAllUser(query);
    } catch (error) {
      this._handleError(error, "getAllUsers", { query });
      throw error;
    }
  }

  async createPatient(body: CreatePatientInput["body"]) {
    try {
      const normalizedEmail = body.patient.email.trim().toLowerCase();

      const existingUser = await this.repository.findByEmail(normalizedEmail);
      if (existingUser) {
        throw new AppError("A user with this email already exists.", 409);
      }

      const hashedPassword = await AuthUtils.hashPassword(body.password);


      const profilePhoto =
        body.patient.profilePhoto && body.patient.profilePhoto.trim() !== ""
          ? body.patient.profilePhoto.trim()
          : null;

          return profilePhoto

  
    } catch (error) {
      this._handleError(error, "createPatient", { email: body.patient.email });
      throw error;
    }
  }
}