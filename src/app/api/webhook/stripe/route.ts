export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-03-25.dahlia",
});

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error("❌ Stripe webhook signature verification failed:", err.message);
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  console.log(`✅ Stripe webhook received: ${event.type}`);

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const buyerUserId = session.metadata?.buyerUserId || session.client_reference_id;

        if (!buyerUserId) {
          console.error("❌ No buyerUserId in session metadata");
          break;
        }

        console.log(`✅ Payment completed for user: ${buyerUserId}`);

        // TODO: Update user subscription in your DB
        // Example with Prisma:
        // await client.user.update({
        //   where: { id: buyerUserId },
        //   data: {
        //     subscription: true,
        //     stripeCustomerId: session.customer as string,
        //   },
        // });

        // For now, log and acknowledge (DB is mocked in this project)
        console.log(`💳 User ${buyerUserId} subscription activated via Stripe`);
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        console.log(`⚠️ Subscription cancelled: ${subscription.id}`);

        // TODO: Update user subscription to false in your DB
        // Find user by stripeCustomerId and set subscription: false
        break;
      }

      case "invoice.payment_succeeded": {
        console.log(`✅ Invoice payment succeeded: ${event.data.object.id}`);
        break;
      }

      case "invoice.payment_failed": {
        console.log(`❌ Invoice payment failed: ${event.data.object.id}`);
        break;
      }

      default:
        console.log(`ℹ️ Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true, status: 200 });
  } catch (error: any) {
    console.error("❌ Error processing Stripe webhook:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
