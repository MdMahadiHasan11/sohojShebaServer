import cookieParser from "cookie-parser";
import cors from "cors";
import "dotenv/config";
import express, { Application, Request, Response } from "express";
import notFound from "./api/middlewares/notFound";
import globalErrorHandler from "./api/middlewares/errors/globalErrorHandler";
import { env } from "./core/config/env.config";
import router from "./api/routes";
const app: Application = express();

app.use(cookieParser());

app.use(cors({ origin: "*", credentials: true }));

//parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req: Request, res: Response) => {
  res.send({
    message: `${env.SERVICE_NAME} Server is running..`,
    environment: env.NODE_ENV,
    uptime: process.uptime().toFixed(2) + " sec",
    timeStamp: new Date().toISOString(),
  });
});

app.use("/api/v1", router);
app.use(globalErrorHandler);
app.use(notFound);

export default app;
