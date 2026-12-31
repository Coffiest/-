import "server-only";

export function getSeller() {
  const name = process.env.SELLER_NAME?.trim() || null;
  const address = process.env.SELLER_ADDRESS?.trim() || null;
  const phone = process.env.SELLER_PHONE?.trim() || null;
  const email = process.env.SELLER_EMAIL?.trim() || null;
  return { name, address, phone, email, complete: Boolean(name && address && phone && email) };
}

/** 決済鍵・入金通知・販売者表示のどれかが欠けている間は販売しない */
export function isSellingEnabled(): boolean {
  return Boolean(
    process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET && getSeller().complete
  );
}
