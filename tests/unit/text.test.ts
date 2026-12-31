import { afterEach, describe, expect, it, vi } from "vitest";
import { joinText } from "@/lib/text";
import { splitByBytes, translateToJa } from "@/lib/translate";

describe("joinText", () => {
  it("日本語は詰め、英語は空白でつなぐ", () => {
    expect(joinText("今日は", "晴れです")).toBe("今日は晴れです");
    expect(joinText("hello", "world")).toBe("hello world");
    expect(joinText("hello", " world")).toBe("hello world");
    expect(joinText("안녕", "하세요")).toBe("안녕 하세요");
    expect(joinText("", "a")).toBe("a");
  });
});

describe("splitByBytes", () => {
  it("上限を超えず、内容を失わない", () => {
    for (const text of ["word ".repeat(300), "漢".repeat(500), "一文です。".repeat(100)]) {
      const parts = splitByBytes(text);
      expect(parts.join("")).toBe(text);
      for (const p of parts) expect(new TextEncoder().encode(p).length).toBeLessThanOrEqual(450);
    }
  });
});

describe("translateToJa", () => {
  afterEach(() => vi.unstubAllGlobals());
  const respond = (body: unknown) => {
    const fetch = vi.fn(async () => Response.json(body));
    vi.stubGlobal("fetch", fetch);
    return fetch;
  };

  it("中国語は簡体字と繁体字を区別して送る", async () => {
    const fetch = respond({ responseStatus: 200, responseData: { translatedText: "こんにちは" } });
    expect(await translateToJa("你好", "zh-TW")).toBe("こんにちは");
    expect(new URL((fetch.mock.calls as unknown[][])[0][0] as string).searchParams.get("langpair")).toBe("zh-TW|ja");
  });

  it("上限の警告文を翻訳結果として扱わない", async () => {
    respond({ responseStatus: 200, responseData: { translatedText: "MYMEMORY WARNING: YOU USED ALL" } });
    await expect(translateToJa("hello", "en-US")).rejects.toThrow();
  });
});
