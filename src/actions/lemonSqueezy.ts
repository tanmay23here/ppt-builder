"use server";

// LemonSqueezy is superseded by Stripe in this project.
// This file is kept for reference but is no longer active.

export const buySubscription = async (buyUserId: string) => {
  // Redirected to Stripe checkout — see actions/stripe.ts
  console.warn("buySubscription via LemonSqueezy is deprecated. Use Stripe instead.");
  return { status: 410, error: "LemonSqueezy integration removed. Use Stripe." };
};
