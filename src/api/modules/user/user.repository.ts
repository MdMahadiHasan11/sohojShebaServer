
import { User } from "@prisma/client";
import { PaginationResult } from "../../../common/interfaces";
import { BaseRepository } from "../../../core/base/base.repository";
import { UserListQuery } from "./user.validator";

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
}
