import Stripe from "stripe";
import httpStatus from "http-status";
import ApiError from "../errors/ApiError";
import { env } from "../../core/config/env.config";

export const stripe = new Stripe(env.STRIPE_SECRET_KEY as string, {
  apiVersion: "2026-12-16.endive",
});

export const stripeInitiatePayment = async (payload: {
  doctorName: string;
  amount: number;
  appointmentId: string;
  transactionId: string;
  email: string;
  patientName?: string;
  doctorId?: string;
}) => {
  try {
    // Safety checks
    if (!payload.amount || payload.amount <= 0) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Invalid appointment amount");
    }

    if (!payload.email || !payload.email.includes("@")) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Valid email is required for Stripe",
      );
    }

    const amountBDT = Math.round(payload.amount);
    const currency = "bdt";

    const session = await stripe.checkout.sessions.create({
      allowed_payment_method_types: ["card"],
      mode: "payment",
      customer_email: payload.email,
      line_items: [
        {
          price_data: {
            currency,
            product_data: {
              name: `Appointment with Dr. ${payload.doctorName}`,
              description: "Online consultation.",
            },
            unit_amount: amountBDT * 100, // Stripe expects amount in smallest unit (paisa/cents)
          },
          quantity: 1,
        },
      ],
      // Very important – use transactionId consistently
      metadata: {
        appointmentId: payload.appointmentId,
        transactionId: payload.transactionId, // ← look for this in your webhook
        patientName: payload.patientName || "Patient",
        doctorName: payload.doctorName,
        originalAmountBDT: payload.amount.toString(),
      },
      success_url: `${process.env.FRONTEND_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/dashboard/my-appointments?status=cancelled`,
      // Optional but recommended
      client_reference_id: payload.transactionId,
      invoice_creation: { enabled: true }, // auto-generate Stripe invoice
      // Store metadata on the underlying payment intent as well
      payment_intent_data: {
        metadata: {
          transactionId: payload.transactionId,
          appointmentId: payload.appointmentId,
        },
      },
    });

    if (!session.url) {
      throw new ApiError(
        httpStatus.INTERNAL_SERVER_ERROR,
        "Failed to create Stripe session",
      );
    }

    return session.url;
  } catch (error: any) {
    console.error("[Stripe Initiate Error]", error);
    throw new ApiError(
      error.statusCode || httpStatus.INTERNAL_SERVER_ERROR,
      error.message || "Failed to initialize Stripe payment",
    );
  }
};