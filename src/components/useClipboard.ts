"use client";

import { useEffect, useRef, useState } from "react";

/** コピーの結果を2秒だけ示す。keyは一覧の中でどれをコピーしたかの目印 */
export function useClipboard() {
  const [result, setResult] = useState<{ key: string; ok: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (text: string, key = "") => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      ok = false;
    }
    setResult({ key, ok });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setResult(null), 2000);
  };

  return { result, copy };
}
