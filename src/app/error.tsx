"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center gap-4 px-4">
      <h1 className="text-large font-bold">表示できませんでした</h1>
      <p className="text-muted">一時的な問題かもしれません。もう一度試してください。</p>
      <button type="button" onClick={reset} className="button-primary">もう一度試す</button>
    </main>
  );
}
