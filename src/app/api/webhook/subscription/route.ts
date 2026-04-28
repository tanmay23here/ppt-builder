// This file is intentionally left as a stub.
// The billing webhook has been migrated to Stripe.
// New webhook endpoint: /api/webhook/stripe
// See: src/app/api/webhook/stripe/route.ts

export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  console.log(
    "[webhook/subscription] ⚠️  This endpoint is deprecated. Billing has moved to Stripe.",
    "Use /api/webhook/stripe instead."
  );
  return NextResponse.json(
    {
      message:
        "Deprecated endpoint. Billing has moved to Stripe. Use /api/webhook/stripe.",
      status: 410,
    },
    { status: 410 }
  );
}
