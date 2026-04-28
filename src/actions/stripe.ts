"use server";

import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-03-25.dahlia",
});

/**
 * Creates a Stripe Checkout Session for subscription purchase.
 * @param userId - The user's database ID (passed as client_reference_id and metadata)
 */
export const createCheckoutSession = async (userId: string) => {
  try {
    if (!userId) {
      return { status: 400, error: "User ID is required" };
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: process.env.STRIPE_PRICE_ID!,
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_HOST_URL}/dashboard?payment=success`,
      cancel_url: `${process.env.NEXT_PUBLIC_HOST_URL}/dashboard?payment=cancelled`,
      client_reference_id: userId,
      metadata: {
        buyerUserId: userId,
      },
    });

    return { status: 200, url: session.url };
  } catch (error: any) {
    console.error("🔴 Stripe createCheckoutSession error:", error);
    return { status: 500, error: error.message || "Internal Server Error" };
  }
};

/**
 * Creates a Stripe Billing Portal session so the user can manage their subscription.
 * @param stripeCustomerId - The Stripe customer ID stored for this user
 */
export const createPortalSession = async (stripeCustomerId: string) => {
  try {
    if (!stripeCustomerId) {
      return { status: 400, error: "Stripe Customer ID is required" };
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: stripeCustomerId,
      return_url: `${process.env.NEXT_PUBLIC_HOST_URL}/dashboard`,
    });

    return { status: 200, url: session.url };
  } catch (error: any) {
    console.error("🔴 Stripe createPortalSession error:", error);
    return { status: 500, error: error.message || "Internal Server Error" };
  }
};
