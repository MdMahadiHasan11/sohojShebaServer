import { Request, Response } from "express";
import { BaseController } from "../../../core/base/base.controller";
import { UserService } from "./user.service";
import { UserListQuery } from "./user.validator";

export class UserController extends BaseController {
  private service: UserService;

  constructor() {
    super();
    this.service = new UserService();
  }

  getAllUser = this.asyncHandler(async (req: Request, res: Response) => {
    const query = req.validatedBody.query as UserListQuery["query"];
    const result = await this.service.getAllUsers(query);
    return this.successResponse(res, result.data, 200, {
      pagination: result.pagination,
      query,
    });
  });
}
