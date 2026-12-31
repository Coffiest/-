import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "ページが見つかりません" };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center gap-4 px-4">
      <h1 className="text-large font-bold">ページが見つかりません</h1>
      <p className="text-muted">URLが変わったか、削除された可能性があります。</p>
      <Link href="/" className="button-primary">トップへ戻る</Link>
    </main>
  );
}
