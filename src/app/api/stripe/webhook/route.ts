import type Stripe from "stripe";
import { getStripe, grantUnlimited, paidUserId } from "@/lib/server/billing";
import { ApiError, handle } from "@/lib/server/http";

/** 支払い後に画面へ戻らず閉じた人にも、Stripeからの通知でプランを反映する */
export const POST = (req: Request) =>
  handle(async () => {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret) throw new ApiError(503, "not-configured", "Webhook is not configured");

    let event: Stripe.Event;
    try {
      event = getStripe().webhooks.constructEvent(
        await req.text(),
        req.headers.get("stripe-signature") ?? "",
        secret
      );
    } catch {
      throw new ApiError(400, "bad-signature", "Invalid signature");
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const userId = paidUserId(session);
      if (userId) await grantUnlimited(userId, session.id);
    }
    return { received: true };
  });
