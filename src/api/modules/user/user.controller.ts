import { Request, Response } from "express";
import { BaseController } from "../../../core/base/base.controller";
import { UserService } from "./user.service";
import { CreatePatientInput, UserListQuery } from "./user.validator";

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

  createPatient = this.asyncHandler(async (req: Request, res: Response) => {
    const body = req.validatedBody.body as CreatePatientInput["body"];
    const result = await this.service.createPatient(body);
    return this.successResponse(res, result, 200,{
      message: "Patient created successfully",
    });
  });
}
