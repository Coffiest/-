import { PRICE_JPY } from "@/lib/plan";
import { requireUser } from "@/lib/server/auth";
import { getStripe, requireSellingEnabled } from "@/lib/server/billing";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { ApiError, handle } from "@/lib/server/http";

export const POST = (req: Request) =>
  handle(async () => {
    requireSellingEnabled();
    const user = await requireUser(req);
    const profile = await adminDb().doc(`users/${user.uid}`).get();
    if (profile.get("isPaid") === true) {
      throw new ApiError(409, "already-paid", "すでに無制限プランを購入済みです。");
    }

    const origin = new URL(req.url).origin;
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      allowed_payment_method_types: ["card"],
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "jpy",
            unit_amount: PRICE_JPY,
            product_data: { name: "LogicVoice 無制限プラン" },
          },
        },
      ],
      customer_email: user.email,
      metadata: { userId: user.uid },
      success_url: `${origin}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/dashboard`,
    });
    return { url: session.url };
  });
