"use client";

import { useCallback, useEffect, useState } from "react";
import { callApi } from "@/lib/api";
import Notice from "./Notice";

/** 決済画面から戻った時の確認。成功するまでURLを残し、再読み込みでもやり直せる */
export default function PurchaseReturn({ sessionId }: { sessionId: string }) {
  const [state, setState] = useState<"checking" | "done" | "failed" | "closed">("checking");
  const [error, setError] = useState("");

  const confirm = useCallback(async () => {
    try {
      await callApi("POST", "/api/checkout/confirm", { sessionId });
      setState("done");
      window.history.replaceState(null, "", "/dashboard");
    } catch (err) {
      setError((err as Error).message);
      setState("failed");
    }
  }, [sessionId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 状態の変更は通信が終わった後だけ
    confirm();
  }, [confirm]);

  if (state === "closed") return null;
  if (state === "done") {
    return <Notice kind="success">購入が完了しました。何件でも保存できます。</Notice>;
  }
  if (state === "checking") {
    return <p role="status" className="text-sub text-muted">支払いを確認しています</p>;
  }
  return (
    <Notice kind="error">
      <p>{error}</p>
      <div className="flex flex-wrap gap-x-6">
        <button
          type="button"
          className="text-link"
          onClick={() => {
            setState("checking");
            confirm();
          }}
        >
          もう一度確認する
        </button>
        <button
          type="button"
          className="text-link"
          onClick={() => {
            window.history.replaceState(null, "", "/dashboard");
            setState("closed");
          }}
        >
          閉じる
        </button>
      </div>
    </Notice>
  );
}
