import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import Stripe from "stripe";
import { PRICE_JPY } from "@/lib/plan";
import { isSellingEnabled } from "./config";
import { adminDb } from "./firebaseAdmin";
import { ApiError } from "./http";

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new ApiError(503, "not-configured", "現在、購入を受け付けていません。");
  return new Stripe(key);
}

export function requireSellingEnabled() {
  if (!isSellingEnabled()) {
    throw new ApiError(503, "not-configured", "現在、購入を受け付けていません。");
  }
}

/** この決済で無制限プランを受け取る利用者。支払い前や別商品ならnull */
export function paidUserId(session: Stripe.Checkout.Session): string | null {
  const paid =
    session.mode === "payment" &&
    session.payment_status === "paid" &&
    session.amount_total === PRICE_JPY &&
    session.currency === "jpy";
  return paid ? (session.metadata?.userId ?? null) : null;
}

export async function grantUnlimited(userId: string, sessionId: string): Promise<void> {
  await adminDb()
    .doc(`users/${userId}`)
    .set(
      { isPaid: true, checkoutSessionId: sessionId, paidAt: FieldValue.serverTimestamp() },
      { merge: true }
    );
}
