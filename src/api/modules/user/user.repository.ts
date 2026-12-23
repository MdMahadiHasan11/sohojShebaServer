import { Prisma, User } from "@prisma/client";
import { PaginationResult } from "../../../common/interfaces";
import { BaseRepository } from "../../../core/base/base.repository";
import { UserListQuery } from "./user.validator";

export type CreatePatientTxInput = {
  email: string;
  hashedPassword: string;
  patient: {
    name: string;
    profilePhoto?: string | null;
    contactNumber?: string | null;
    address?: string | null;
  };
};

export class UserRepository extends BaseRepository<"user"> {
  constructor() {
    super("user");
  }

  async getUserById(id: string) {
    return await this.findById(id);
  }

  async getAllUser(
    query: UserListQuery["query"],
  ): Promise<PaginationResult<User>> {
    return await this.getList(query);
  }

  async findByEmail(email: string) {
    return await this.findOne({ email });
  }
  async createPatientWithUser(input: CreatePatientTxInput) {}
}
