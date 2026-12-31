"use client";

import Link from "next/link";
import { useState } from "react";
import { callApi } from "@/lib/api";
import { PRICE_JPY } from "@/lib/plan";
import Dialog from "./Dialog";
import Notice from "./Notice";

export default function PurchaseDialog({ onClose }: { onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const purchase = async () => {
    setBusy(true);
    setError("");
    try {
      const { url } = await callApi<{ url: string }>("POST", "/api/checkout");
      window.location.assign(url);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <Dialog title="無制限プラン" onClose={onClose}>
      <p className="text-sub text-muted">
        一度の支払いで、何件でも保存できるようになります。毎月の料金はかかりません。
      </p>
      <p className="my-6 text-large font-bold">
        {PRICE_JPY}円<span className="ml-2 text-sub font-normal text-muted">税込・買い切り</span>
      </p>
      <div className="grid gap-2">
        {error && <Notice kind="error">{error}</Notice>}
        <button type="button" onClick={purchase} disabled={busy} className="button-primary">
          {busy ? "決済画面を開いています" : "Stripeで支払う"}
        </button>
        <button type="button" onClick={onClose} disabled={busy} className="button-secondary">
          キャンセル
        </button>
      </div>
      <p className="mt-4 text-note text-muted">
        購入前に<Link href="/terms" target="_blank" className="underline">利用規約</Link>と
        <Link href="/legal" target="_blank" className="underline">特定商取引法に基づく表記</Link>
        を確認してください。
      </p>
    </Dialog>
  );
}
