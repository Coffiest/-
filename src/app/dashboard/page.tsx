"use client";

import Link from "next/link";
import { useState } from "react";
import History from "@/components/History";
import PurchaseReturn from "@/components/PurchaseReturn";
import Recorder from "@/components/Recorder";
import { useAuth } from "@/contexts/AuthContext";

export default function DashboardPage() {
  const { user } = useAuth();
  // 親のレイアウトがログイン確認後にだけ表示するため、必ずブラウザ上で実行される
  const [sessionId] = useState(() =>
    typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("session_id")
  );
  if (!user) return null;

  return (
    <div className="grid gap-8">
      <h1 className="sr-only">録音</h1>
      {sessionId && <PurchaseReturn sessionId={sessionId} />}
      <Recorder key={user.uid} userId={user.uid} />
      <section aria-labelledby="recent">
        <div className="mb-2 flex items-center justify-between">
          <h2 id="recent" className="text-title font-bold">
            最近の記録
          </h2>
          <Link href="/dashboard/history" className="text-link text-sub">
            すべて見る
          </Link>
        </div>
        <History limit={3} />
      </section>
    </div>
  );
}
