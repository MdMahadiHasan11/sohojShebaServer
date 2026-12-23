import { Router } from "express";
import { UserRoutes } from "../modules/user/user.route";
import { UploadRoutes } from "../modules/upload/upload.route";

const router = Router();
router.use("/user", new UserRoutes().getRouter());
router.use("/upload", new UploadRoutes().getRouter());

export default router;
