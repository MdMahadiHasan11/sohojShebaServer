import { Request, Response } from "express";
import { stripe } from "../../helper/stripe";

import { PaymentService } from "./payment.service";
import { validateSslPayment } from "../sslCommerz/sslCommerz.service";
import { PaymentGateway } from "@prisma/client";
import catchAsync from "../../../core/shared/catchAsync";
import { env } from "../../../core/config/env.config";
import sendResponse from "../../../core/shared/sendResponse";

const handleStripeWebhookEvent = catchAsync(
  async (req: Request, res: Response) => {
    const sig = req.headers["stripe-signature"] as string;
    const webhookSecret = env.STRIPE_WEBHOOK_SECRET as string;

    if (!webhookSecret) {
      console.error("⚠️ Stripe webhook secret not configured");
      return res.status(500).send("Webhook secret not configured");
    }

    let event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err: any) {
      console.error("⚠️ Webhook signature verification failed:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }
    console.log({ event });

    try {
      const result = await PaymentService.handleStripeWebhookEvent(event);

      sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Webhook processed successfully",
        data: result,
      });
    } catch (error: any) {
      console.error("❌ Error processing webhook:", error);
      sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Webhook received but processing failed",
        data: { error: error.message },
      });
    }
  },
);

const sslSuccess = catchAsync(async (req: Request, res: Response) => {
  const source = { ...req.query, ...req.body } as Record<string, unknown>;
  const tran_id =
    typeof source.tran_id === "string" ? source.tran_id : undefined;
  const val_id = typeof source.val_id === "string" ? source.val_id : undefined;

  console.log("-------------------ssl query--------------", req.query);
  console.log("-------------------ssl body---------------", req.body);

  if (!tran_id || !val_id) {
    return res.redirect(
      303,
      `${env.SSL_FAIL_FRONTEND_URL}?error=missing_tran_id`,
    );
  }

  const validation = await validateSslPayment(val_id);

  if (!validation.valid) {
    return res.redirect(
      303,
      `${env.SSL_FAIL_FRONTEND_URL}?error=invalid_payment`,
    );
  }

  await PaymentService.confirmPayment(
    tran_id,
    PaymentGateway.SSLCOMMERZ,
    validation.data,
  );

  return res.redirect(
    303,
    `${env.SSL_SUCCESS_FRONTEND_URL}?tran_id=${encodeURIComponent(tran_id)}`,
  );
});

const sslFail = catchAsync(async (req, res) => {
  res.redirect(env.SSL_FAIL_FRONTEND_URL);
});

const sslCancel = catchAsync(async (req, res) => {
  res.redirect(env.SSL_CANCEL_FRONTEND_URL);
});

const sslIpn = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
const { tran_id, status, val_id } = payload;

 if (!tran_id || !val_id || !["VALID", "VALIDATED"].includes(status)) {
    return res.status(200).send("OK");
  }
  const validation = await validateSslPayment(val_id);

  if (validation.valid) {
    await PaymentService.confirmPayment(
      tran_id,
      PaymentGateway.SSLCOMMERZ,
      validation.data,
    );
  }

  res.status(200).send("IPN processed");
});

export const PaymentController = {
  handleStripeWebhookEvent,
  sslSuccess,
  sslFail,
  sslCancel,
  sslIpn,
};
