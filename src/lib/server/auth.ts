import "server-only";
import type { DecodedIdToken } from "firebase-admin/auth";
import { adminAuth } from "./firebaseAdmin";
import { ApiError } from "./http";

export async function requireUser(req: Request): Promise<DecodedIdToken> {
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) throw new ApiError(401, "unauthenticated", "ログインが必要です。");
  const auth = adminAuth();
  try {
    return await auth.verifyIdToken(token);
  } catch {
    throw new ApiError(401, "unauthenticated", "ログインの有効期限が切れました。もう一度ログインしてください。");
  }
}
