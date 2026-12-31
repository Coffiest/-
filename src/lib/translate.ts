import type { LangCode } from "./speech";

const ENDPOINT = "https://api.mymemory.translated.net/get";
const MAX_BYTES = 450; // 1回に送れる長さに上限があるため、余裕を持って分ける

export function splitByBytes(text: string, maxBytes = MAX_BYTES): string[] {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = "";
  let size = 0;
  // 空白か句読点までを1単位にして、単語の途中で切らない
  for (const unit of text.match(/[^\s、。，．,.!?！？]*[\s、。，．,.!?！？]*/gu) ?? []) {
    const pieces = encoder.encode(unit).length > maxBytes ? Array.from(unit) : [unit];
    for (const piece of pieces) {
      const bytes = encoder.encode(piece).length;
      if (size + bytes > maxBytes && current) {
        parts.push(current);
        current = "";
        size = 0;
      }
      current += piece;
      size += bytes;
    }
  }
  if (current.trim()) parts.push(current);
  return parts;
}

/** 日本語に翻訳する。失敗したら例外を投げるので、呼び出し側で原文を残す */
export async function translateToJa(text: string, lang: LangCode): Promise<string> {
  const source = lang.startsWith("zh") ? lang : lang.split("-")[0];
  const results: string[] = [];
  for (const part of splitByBytes(text)) {
    const params = new URLSearchParams({ q: part.trim(), langpair: `${source}|ja` });
    const res = await fetch(`${ENDPOINT}?${params}`, { signal: AbortSignal.timeout(10000) });
    const data = await res.json();
    const translated: unknown = data?.responseData?.translatedText;
    // 利用上限に達した時は、翻訳文の代わりに警告文が返ってくる
    if (!res.ok || Number(data?.responseStatus) !== 200 || typeof translated !== "string" ||
        !translated || translated.startsWith("MYMEMORY WARNING")) {
      throw new Error("translation failed");
    }
    results.push(translated);
  }
  return results.join("");
}
