import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc } from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-logicvoice",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
});
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), "users/alice"), { saveCount: 1 });
    await setDoc(doc(ctx.firestore(), "users/alice/transcriptions/t1"), { text: "メモ" });
  });
});
afterAll(() => env.cleanup());

const as = (uid: string) => env.authenticatedContext(uid).firestore();

it("本人は自分の情報を読め、記録を消せる", async () => {
  const db = as("alice");
  await assertSucceeds(getDoc(doc(db, "users/alice")));
  const list = await assertSucceeds(getDocs(collection(db, "users/alice/transcriptions")));
  expect(list.size).toBe(1);
  await assertSucceeds(deleteDoc(doc(db, "users/alice/transcriptions/t1")));
});

it("本人でも、支払い済みの印や保存回数や記録を直接書けない", async () => {
  const db = as("alice");
  await assertFails(updateDoc(doc(db, "users/alice"), { isPaid: true }));
  await assertFails(updateDoc(doc(db, "users/alice"), { saveCount: 0 }));
  await assertFails(deleteDoc(doc(db, "users/alice")));
  await assertFails(setDoc(doc(db, "users/alice/transcriptions/t2"), { text: "x" }));
  await assertFails(updateDoc(doc(db, "users/alice/transcriptions/t1"), { text: "x" }));
});

it("他人と未ログインの人は読むことも消すこともできない", async () => {
  for (const db of [as("bob"), env.unauthenticatedContext().firestore()]) {
    await assertFails(getDoc(doc(db, "users/alice")));
    await assertFails(getDocs(collection(db, "users/alice/transcriptions")));
    await assertFails(deleteDoc(doc(db, "users/alice/transcriptions/t1")));
  }
});
