import type { Metadata } from "next";
import Document from "@/components/Document";
import { PRICE_JPY } from "@/lib/plan";
import { getSeller, isSellingEnabled } from "@/lib/server/config";

export const metadata: Metadata = { title: "特定商取引法に基づく表記" };
export const dynamic = "force-dynamic";

export default function LegalPage() {
  const seller = getSeller();
  const rows = [
    ["販売業者", seller.name],
    ["所在地", seller.address],
    ["電話番号", seller.phone],
    ["メールアドレス", seller.email],
    ["販売価格", `無制限プラン ${PRICE_JPY}円（税込）`],
    ["価格以外の費用", "インターネットの通信料は利用者の負担です。"],
    ["支払い方法", "クレジットカード（Stripeによる決済）"],
    ["支払い時期", "購入の手続きをした時に支払いが確定します。"],
    ["提供時期", "支払いの確認後、すぐに利用できます。"],
    ["返品・返金", "デジタルサービスの性質上、購入後の利用者の都合による返金は受け付けません。支払い後に無制限プランが使えない場合や二重に支払った場合は、確認のうえ対応します。"],
    ["動作環境", "音声認識に対応したブラウザ（Google Chrome、Microsoft Edgeなど）、マイク、インターネット接続"],
  ];
  return (
    <Document title="特定商取引法に基づく表記">
      {!isSellingEnabled() && <p>現在は販売の準備中で、購入を受け付けていません。</p>}
      <dl className="card mt-6 divide-y divide-line px-4">
        {rows.map(([term, value]) => (
          <div key={term} className="grid gap-1 py-4 sm:grid-cols-[160px_1fr]">
            <dt className="text-sub text-muted">{term}</dt>
            <dd className="break-words">{value ?? "準備中"}</dd>
          </div>
        ))}
      </dl>
    </Document>
  );
}
