import { Request, Response } from "express";
import { BaseController } from "../../../core/base/base.controller";

export class UploadController extends BaseController {
  constructor() {
    super();
  }

  uploadSingle = this.asyncHandler(async (req: Request, res: Response) => {
    const file = req.file;
    if (!file) {
      throw new Error("No file uploaded");
    }

    const result = {
      url: (file as any).path,
      image_id: (file as any).filename,
    };

    return this.successResponse(res, result, 200);
  });
}
