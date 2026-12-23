import { Router } from "express";
import { UserRoutes } from "../modules/user/user.route";

const router = Router();
router.use("/user", new UserRoutes().getRouter());

export default router;
