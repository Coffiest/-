import type { Metadata } from "next";
import History from "@/components/History";

export const metadata: Metadata = { title: "履歴" };

export default function HistoryPage() {
  return (
    <>
      <h1 className="mb-4 text-large font-bold">履歴</h1>
      <History />
    </>
  );
}
