import { FieldValue } from "firebase-admin/firestore";
import { FREE_SAVES_LIMIT, MAX_TEXT_LENGTH } from "@/lib/plan";
import { requireUser } from "@/lib/server/auth";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { ApiError, handle, readJson } from "@/lib/server/http";

const ID_PATTERN = /^[A-Za-z0-9-]{16,64}$/;

export const POST = (req: Request) =>
  handle(async () => {
    const { uid } = await requireUser(req);
    const body = await readJson(req);
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const id = typeof body.id === "string" ? body.id : "";
    if (!text || !ID_PATTERN.test(id)) {
      throw new ApiError(400, "bad-request", "保存する文章がありません。");
    }
    if (text.length > MAX_TEXT_LENGTH) {
      throw new ApiError(413, "too-long", `1件に保存できるのは${MAX_TEXT_LENGTH.toLocaleString()}文字までです。`);
    }

    const db = adminDb();
    const userRef = db.doc(`users/${uid}`);
    const itemRef = userRef.collection("transcriptions").doc(id);

    // 回数の確認と保存を1つの処理にまとめ、同時に押しても無料枠を超えないようにする
    await db.runTransaction(async (tx) => {
      const [profile, item] = await tx.getAll(userRef, itemRef);
      if (item.exists) return; // 通信のやり直しによる二重保存を防ぐ
      const saveCount: number = profile.get("saveCount") ?? 0;
      if (profile.get("isPaid") !== true && saveCount >= FREE_SAVES_LIMIT) {
        throw new ApiError(402, "payment-required", "無料の保存枠を使い切りました。");
      }
      tx.create(itemRef, { text, userId: uid, createdAt: FieldValue.serverTimestamp() });
      tx.set(userRef, { saveCount: FieldValue.increment(1) }, { merge: true });
    });
    return { id };
  });
