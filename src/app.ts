import cookieParser from "cookie-parser";
import cors from "cors";
import cron from "node-cron";
import "dotenv/config";
import express, { Application, Request, Response } from "express";
import notFound from "./api/middlewares/notFound";
import globalErrorHandler from "./api/middlewares/errors/globalErrorHandler";
import { env } from "./core/config/env.config";
import router from "./api/routes";
import db from "./core/lib/prisma";
import { PaymentController } from "./api/modules/payment/payment.controller";
import { AppointmentService } from "./api/modules/appointment/appointment.service";
import "./core/config/passport";
import passport from "passport";

const app: Application = express();
app.set("trust proxy", 1);
app.use(passport.initialize());
app.use(cookieParser());
app.post(
  "/api/v1/webhook",
  express.raw({ type: "application/json" }),
  PaymentController.handleStripeWebhookEvent,
);

const allowedOrigins = [
  "http://localhost:3000",
  "https://sohoj-sheba-rust.vercel.app",
  "https://securepay.sslcommerz.com",
  "https://sandbox.sslcommerz.com",
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);

//parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

cron.schedule("*/5 * * * *", () => {
  try {
    console.log("Node cron called at ", new Date());
    AppointmentService.cancelUnpaidAppointments();
  } catch (err) {
    console.error(err);
  }
});



app.get("/", (_req: Request, res: Response) => {
  res.send({
    message: `${env.SERVICE_NAME} Server is running..`,
    environment: env.NODE_ENV,
    // uptime: process.uptime().toFixed(2) + " sec",
    timeStamp: new Date().toISOString(),
  });
});


app.get("/health", async (_req, res) => {
  const isHealthy = await db.healthCheck();

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? "OK" : "unhealthy",
    message: isHealthy ? "Server is healthy" : "Server is unhealthy",
    database: isHealthy ? "connected" : "disconnected",
  });
});

app.use("/api/v1", router);
app.use(globalErrorHandler);
app.use(notFound);

export default app;
