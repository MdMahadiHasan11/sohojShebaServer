import { BaseRoutes } from "../../../core/base/base.routes";
import { DirectFileUploader } from "../../../core/helper/directFileUploader";
import { UploadController } from "./upload.controller";

export class UploadRoutes extends BaseRoutes<UploadController> {
  constructor() {
    super(new UploadController());
  }

  protected registerRoutes(): void {
    this.router.post(
      "/single",
      DirectFileUploader.uploadCloud.single("file"),
      this.controller.uploadSingle,
    );
  }
}
