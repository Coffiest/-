import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { SpeechRecognizer } from "@/lib/speech";

class FakeRecognition {
  static all: FakeRecognition[] = [];
  lang = "";
  onresult?: (e: unknown) => void;
  onerror?: (e: unknown) => void;
  onend?: () => void;
  start = vi.fn(() => void FakeRecognition.all.push(this));
  stop = vi.fn();
  abort = vi.fn();
  result(...items: [string, boolean][]) {
    this.onresult?.({
      resultIndex: 0,
      results: items.map(([transcript, isFinal]) => Object.assign([{ transcript }], { isFinal })),
    });
  }
}
const latest = () => FakeRecognition.all[FakeRecognition.all.length - 1];

const handlers = { onInterim: vi.fn(), onFinal: vi.fn(), onError: vi.fn(), onEnd: vi.fn() };

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  FakeRecognition.all = [];
  vi.stubGlobal("window", { webkitSpeechRecognition: FakeRecognition });
  vi.stubGlobal("navigator", { userAgent: "test" });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const begin = () => {
  const r = new SpeechRecognizer(handlers, "ja-JP");
  r.start();
  return r;
};

it("無音で切れても自動でつなぎ直す", () => {
  begin();
  latest().onerror?.({ error: "no-speech" });
  latest().onend?.();
  vi.advanceTimersByTime(200);
  expect(FakeRecognition.all).toHaveLength(2);
  expect(handlers.onEnd).not.toHaveBeenCalled();
});

it("停止後に届く最後の確定結果を受け取り、終了は1回だけ知らせる", () => {
  const r = begin();
  latest().result(["途中", false]);
  r.stop();
  expect(handlers.onEnd).not.toHaveBeenCalled();
  latest().result(["途中まで", true]);
  latest().onend?.();
  vi.advanceTimersByTime(5000);
  expect(handlers.onFinal.mock.calls).toEqual([["途中まで", "ja-JP"]]);
  expect(handlers.onEnd).toHaveBeenCalledTimes(1);
});

it("確定結果が届かなくても、表示していた言葉を残して終わる", () => {
  const r = begin();
  latest().result(["途中", false]);
  r.stop();
  vi.advanceTimersByTime(2000);
  expect(handlers.onFinal.mock.calls).toEqual([["途中", "ja-JP"]]);
  expect(handlers.onEnd).toHaveBeenCalledTimes(1);
});

it("複数の途中結果をつなげて示す", () => {
  begin();
  latest().result(["今日", false], ["は", false]);
  expect(handlers.onInterim).toHaveBeenLastCalledWith("今日は");
});

it("通信エラーが続いたら、無限に繰り返さず知らせて止まる", () => {
  begin();
  for (let i = 0; i < 5; i++) {
    latest().onerror?.({ error: "network" });
    latest().onend?.();
    vi.advanceTimersByTime(10000);
  }
  expect(FakeRecognition.all).toHaveLength(5);
  expect(handlers.onError).toHaveBeenCalledTimes(1);
  expect(handlers.onEnd).toHaveBeenCalledTimes(1);
});

it("マイクを拒否されたら止まる", () => {
  begin();
  latest().onerror?.({ error: "not-allowed" });
  latest().onend?.();
  vi.advanceTimersByTime(10000);
  expect(FakeRecognition.all).toHaveLength(1);
  expect(handlers.onEnd).toHaveBeenCalledTimes(1);
});

it("録音中に言語を変えると、つなぎ直した時に反映される", () => {
  const r = begin();
  r.switchLang("en-US");
  latest().onend?.();
  vi.advanceTimersByTime(200);
  expect(latest().lang).toBe("en-US");
});

it("画面を離れた後は何も知らせない", () => {
  const r = begin();
  const first = latest();
  r.dispose();
  first.result(["遅れて届いた", true]);
  first.onend?.();
  vi.advanceTimersByTime(10000);
  expect(first.abort).toHaveBeenCalled();
  expect(handlers.onFinal).not.toHaveBeenCalled();
  expect(FakeRecognition.all).toHaveLength(1);
});
