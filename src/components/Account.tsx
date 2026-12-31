"use client";

import { useState } from "react";
import { logout, useAuth } from "@/contexts/AuthContext";
import { callApi } from "@/lib/api";
import { FREE_SAVES_LIMIT, PRICE_JPY } from "@/lib/plan";
import ConfirmDialog from "./ConfirmDialog";
import Notice from "./Notice";
import PurchaseDialog from "./PurchaseDialog";
import { useProfile } from "./useProfile";

export default function Account() {
  const { user } = useAuth();
  const profile = useProfile();
  const [dialog, setDialog] = useState<"purchase" | "delete" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const leave = async () => {
    // 共用の端末に文章を残さない
    if (user) sessionStorage.removeItem(`draft:${user.uid}`);
    await logout();
  };

  const deleteAccount = async () => {
    setBusy(true);
    setError("");
    try {
      await callApi("DELETE", "/api/account");
      await leave();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
      setDialog(null);
    }
  };

  return (
    <div className="grid gap-6">
      {error && <Notice kind="error">{error}</Notice>}

      <dl className="card divide-y divide-line px-4">
        <div className="py-4">
          <dt className="text-note text-muted">ログイン中</dt>
          <dd className="break-all">{user?.email}</dd>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 py-4">
          <div>
            <dt className="text-note text-muted">プラン</dt>
            <dd>
              {!profile ? "確認中" : profile.isPaid ? "無制限（購入済み）" : `無料（保存は${FREE_SAVES_LIMIT}件まで）`}
            </dd>
          </div>
          {profile && !profile.isPaid && (
            <button type="button" className="button-primary" onClick={() => setDialog("purchase")}>
              {PRICE_JPY}円で無制限にする
            </button>
          )}
        </div>
      </dl>

      <button type="button" className="button-secondary" onClick={leave}>
        ログアウト
      </button>

      <section>
        <h2 className="text-body font-bold">アカウントの削除</h2>
        <p className="mt-2 text-sub text-muted">
          保存した記録と購入済みのプランもすべて消え、元に戻せません。
        </p>
        <button
          type="button"
          className="inline-flex min-h-[44px] items-center text-danger underline underline-offset-4"
          onClick={() => setDialog("delete")}
        >
          アカウントを削除する
        </button>
      </section>

      {dialog === "purchase" && <PurchaseDialog onClose={() => setDialog(null)} />}
      {dialog === "delete" && (
        <ConfirmDialog
          title="アカウントを削除しますか"
          message={`保存した記録がすべて消えます。${profile?.isPaid ? "購入済みの無制限プランも失われます。" : ""}元に戻すことはできません。`}
          action={busy ? "削除中" : "完全に削除する"}
          busy={busy}
          onConfirm={deleteAccount}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}
