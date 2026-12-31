import { randomUUID } from "node:crypto";
import Stripe from "stripe";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const retrieve = vi.hoisted(() => vi.fn());
const create = vi.hoisted(() => vi.fn());

vi.mock("stripe", async (importOriginal) => {
  const Original = (await importOriginal<typeof import("stripe")>()).default;
  return {
    default: class extends Original {
      constructor(key: string) {
        super(key);
        Object.assign(this.checkout.sessions, { retrieve, create });
      }
    },
  };
});

const SECRET = "whsec_test";
const paidSession = {
  id: "cs_test_1",
  mode: "payment",
  payment_status: "paid",
  amount_total: 500,
  currency: "jpy",
};

let adminAuth: typeof import("@/lib/server/firebaseAdmin").adminAuth;
let adminDb: typeof import("@/lib/server/firebaseAdmin").adminDb;
let save: (req: Request) => Promise<Response>;
let checkout: (req: Request) => Promise<Response>;
let confirm: (req: Request) => Promise<Response>;
let webhook: (req: Request) => Promise<Response>;
let removeAccount: (req: Request) => Promise<Response>;

beforeAll(async () => {
  vi.stubEnv("NEXT_PUBLIC_FIREBASE_PROJECT_ID", "demo-logicvoice");
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_dummy");
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", SECRET);
  for (const key of ["NAME", "ADDRESS", "PHONE", "EMAIL"]) vi.stubEnv(`SELLER_${key}`, "test");
  ({ adminAuth, adminDb } = await import("@/lib/server/firebaseAdmin"));
  save = (await import("@/app/api/transcriptions/route")).POST;
  checkout = (await import("@/app/api/checkout/route")).POST;
  confirm = (await import("@/app/api/checkout/confirm/route")).POST;
  webhook = (await import("@/app/api/stripe/webhook/route")).POST;
  removeAccount = (await import("@/app/api/account/route")).DELETE;
});

let uid: string;
let token: string;

beforeEach(async () => {
  retrieve.mockReset();
  create.mockReset().mockResolvedValue({ url: "https://checkout.stripe.com/test" });
  const res = await fetch(
    `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: `${randomUUID()}@example.com`, password: "password", returnSecureToken: true }),
    }
  );
  ({ localId: uid, idToken: token } = await res.json());
});

const request = (body?: unknown, auth = `Bearer ${token}`) =>
  new Request("https://app.example/api", {
    method: "POST",
    headers: { authorization: auth },
    body: JSON.stringify(body ?? {}),
  });
const profile = async () => (await adminDb().doc(`users/${uid}`).get()).data();
const countSaved = async () => (await adminDb().collection(`users/${uid}/transcriptions`).get()).size;

describe("保存", () => {
  it("未ログインと偽のトークンを拒む", async () => {
    expect((await save(request({}, ""))).status).toBe(401);
    expect((await save(request({}, "Bearer fake"))).status).toBe(401);
  });

  it("同時に送っても無料枠は1件だけ", async () => {
    const all = await Promise.all(
      [1, 2, 3].map((n) => save(request({ id: randomUUID(), text: `メモ${n}` })))
    );
    expect(all.map((r) => r.status).sort()).toEqual([200, 402, 402]);
    expect(await countSaved()).toBe(1);
  });

  it("同じ保存の再送は二重にならない", async () => {
    const body = { id: randomUUID(), text: "メモ" };
    expect((await save(request(body))).status).toBe(200);
    expect((await save(request(body))).status).toBe(200);
    expect(await countSaved()).toBe(1);
    expect((await profile())?.saveCount).toBe(1);
  });

  it("空の文章、長すぎる文章、不正なIDを拒む", async () => {
    expect((await save(request({ id: randomUUID(), text: "  " }))).status).toBe(400);
    expect((await save(request({ id: "../../x", text: "a" }))).status).toBe(400);
    expect((await save(request({ id: randomUUID(), text: "a".repeat(200_001) }))).status).toBe(413);
  });

  it("購入済みなら何件でも保存できる", async () => {
    await adminDb().doc(`users/${uid}`).set({ isPaid: true, saveCount: 5 });
    expect((await save(request({ id: randomUUID(), text: "メモ" }))).status).toBe(200);
  });
});

describe("購入", () => {
  it("本人のIDで決済を作り、購入済みの人には作らない", async () => {
    expect(await (await checkout(request())).json()).toEqual({ url: "https://checkout.stripe.com/test" });
    expect(create.mock.calls[0][0]).toMatchObject({ metadata: { userId: uid } });
    await adminDb().doc(`users/${uid}`).set({ isPaid: true });
    expect((await checkout(request())).status).toBe(409);
  });

  it("販売者の表示が欠けている間は売らない", async () => {
    vi.stubEnv("SELLER_ADDRESS", "");
    expect((await checkout(request())).status).toBe(503);
    vi.stubEnv("SELLER_ADDRESS", "test");
  });

  it("本人の支払いだけを反映する", async () => {
    const cases = [
      { ...paidSession, metadata: { userId: "someone-else" } },
      { ...paidSession, metadata: { userId: uid }, payment_status: "unpaid" },
      { ...paidSession, metadata: { userId: uid }, amount_total: 1 },
    ];
    for (const session of cases) {
      retrieve.mockResolvedValueOnce(session);
      expect((await confirm(request({ sessionId: "cs_test_1" }))).status).toBe(403);
    }
    expect((await profile())?.isPaid).toBeUndefined();

    retrieve.mockResolvedValueOnce({ ...paidSession, metadata: { userId: uid } });
    expect((await confirm(request({ sessionId: "cs_test_1" }))).status).toBe(200);
    expect((await profile())?.isPaid).toBe(true);
  });

  it("Stripeの通知は署名が正しい時だけ反映する", async () => {
    const payload = JSON.stringify({
      id: "evt_1",
      object: "event",
      type: "checkout.session.completed",
      data: { object: { ...paidSession, metadata: { userId: uid } } },
    });
    const send = (signature: string) =>
      webhook(new Request("https://app.example", { method: "POST", headers: { "stripe-signature": signature }, body: payload }));
    expect((await send("t=1,v1=bad")).status).toBe(400);
    expect((await profile())?.isPaid).toBeUndefined();

    const signature = new Stripe("sk_test_dummy").webhooks.generateTestHeaderString({ payload, secret: SECRET });
    expect((await send(signature)).status).toBe(200);
    expect((await profile())?.isPaid).toBe(true);
  });
});

it("アカウントを削除すると、記録も一緒に消える", async () => {
  await save(request({ id: randomUUID(), text: "メモ" }));
  expect((await removeAccount(request())).status).toBe(200);
  expect(await countSaved()).toBe(0);
  expect(await profile()).toBeUndefined();
  await expect(adminAuth().getUser(uid)).rejects.toThrow();
});
