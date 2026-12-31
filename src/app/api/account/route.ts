import { requireUser } from "@/lib/server/auth";
import { adminAuth, adminDb } from "@/lib/server/firebaseAdmin";
import { handle } from "@/lib/server/http";

export const DELETE = (req: Request) =>
  handle(async () => {
    const { uid } = await requireUser(req);
    const db = adminDb();
    await db.recursiveDelete(db.doc(`users/${uid}`));
    await adminAuth().deleteUser(uid);
    return { deleted: true };
  });
