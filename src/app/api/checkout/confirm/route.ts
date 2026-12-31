import { requireUser } from "@/lib/server/auth";
import { getStripe, grantUnlimited, paidUserId } from "@/lib/server/billing";
import { ApiError, handle, readJson } from "@/lib/server/http";

export const POST = (req: Request) =>
  handle(async () => {
    const { uid } = await requireUser(req);
    const { sessionId } = await readJson(req);
    if (typeof sessionId !== "string" || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) {
      throw new ApiError(400, "bad-request", "決済の情報が正しくありません。");
    }
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    // 他人の決済完了URLを使い回せないよう、支払った本人かを確かめる
    if (paidUserId(session) !== uid) {
      throw new ApiError(403, "not-paid", "このアカウントの支払いを確認できませんでした。");
    }
    await grantUnlimited(uid, session.id);
    return { paid: true };
  });
