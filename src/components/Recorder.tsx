"use client";

import { Check, Copy, Download, Mic, Save, Square, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ApiRequestError, callApi } from "@/lib/api";
import { FREE_SAVES_LIMIT, MAX_TEXT_LENGTH, PRICE_JPY } from "@/lib/plan";
import { isSpeechSupported, SpeechRecognizer, SUPPORTED_LANGUAGES, type LangCode } from "@/lib/speech";
import { downloadText, joinText } from "@/lib/text";
import { translateToJa } from "@/lib/translate";
import ConfirmDialog from "./ConfirmDialog";
import Notice from "./Notice";
import PurchaseDialog from "./PurchaseDialog";
import { useClipboard } from "./useClipboard";
import { useProfile } from "./useProfile";

const noSubscribe = () => () => {};
const formatTime = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

type Status = "idle" | "recording" | "stopping";

export default function Recorder({ userId }: { userId: string }) {
  const draftKey = `draft:${userId}`;
  const supported = useSyncExternalStore(noSubscribe, isSpeechSupported, () => true);
  const profile = useProfile();

  const [status, setStatus] = useState<Status>("idle");
  // 決済画面への移動や再読み込みで、保存前の文章が消えないようにする
  const [text, setText] = useState(() => sessionStorage.getItem(draftKey) ?? "");
  const [interim, setInterim] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [lang, setLang] = useState<LangCode>("ja-JP");
  const [translate, setTranslate] = useState(false);
  const [pending, setPending] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [dialog, setDialog] = useState<"purchase" | "clear" | null>(null);
  const { result: copyResult, copy } = useClipboard();

  const recognizer = useRef<SpeechRecognizer | null>(null);
  const translateRef = useRef(false);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const saveId = useRef<{ id: string; text: string } | null>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (text) sessionStorage.setItem(draftKey, text);
    else sessionStorage.removeItem(draftKey);
  }, [draftKey, text]);

  useEffect(() => () => recognizer.current?.dispose(), []);

  // 録音中は経過時間を進め、画面の自動消灯で録音が止まるのを防ぐ
  useEffect(() => {
    if (status !== "recording") return;
    const startedAt = Date.now();
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 500);
    let lock: WakeLockSentinel | undefined;
    let finished = false;
    navigator.wakeLock?.request("screen").then(
      (l) => {
        if (finished) l.release();
        else lock = l;
      },
      () => {}
    );
    return () => {
      finished = true;
      clearInterval(timer);
      lock?.release();
    };
  }, [status]);

  useEffect(() => {
    if (status === "idle") return;
    textarea.current?.scrollTo({ top: textarea.current.scrollHeight });
  }, [text, interim, status]);

  // 翻訳の返事が前後しても、話した順に並べる
  const append = useCallback((spoken: string, spokenLang: LangCode) => {
    const translating = translateRef.current && spokenLang !== "ja-JP";
    const work = translating ? translateToJa(spoken, spokenLang) : Promise.resolve(spoken);
    const result = work.catch(() => {
      setError("翻訳できなかった部分は、原文のまま残しました。");
      return spoken;
    });
    setPending((n) => n + 1);
    queue.current = queue.current.then(async () => {
      const next = await result;
      setText((prev) => joinText(prev, next));
      setPending((n) => n - 1);
    });
  }, []);

  if (!supported) {
    return (
      <Notice kind="error">
        このブラウザは音声認識に対応していません。Google ChromeまたはMicrosoft Edgeで開いてください。
      </Notice>
    );
  }

  const start = () => {
    setError("");
    setSaved(false);
    setElapsed(0);
    setStatus("recording");
    recognizer.current = new SpeechRecognizer(
      { onInterim: setInterim, onFinal: append, onError: setError, onEnd: () => setStatus("idle") },
      lang
    );
    recognizer.current.start();
  };

  const stop = () => {
    setStatus("stopping");
    recognizer.current?.stop();
  };

  const changeLang = (next: LangCode) => {
    setLang(next);
    if (status === "recording") recognizer.current?.switchLang(next);
  };

  const save = async () => {
    const content = text.trim();
    setSaving(true);
    setError("");
    // 同じ文章の再送には同じIDを使い、二重に保存されるのを防ぐ
    if (saveId.current?.text !== content) {
      saveId.current = { id: crypto.randomUUID(), text: content };
    }
    try {
      await callApi("POST", "/api/transcriptions", saveId.current);
      saveId.current = null;
      setText("");
      setElapsed(0);
      setSaved(true);
    } catch (err) {
      if (err instanceof ApiRequestError && err.code === "payment-required") setDialog("purchase");
      else setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const idle = status === "idle" && pending === 0;
  const hasText = text.trim().length > 0;
  const tooLong = text.length > MAX_TEXT_LENGTH;
  const copied = copyResult?.ok;
  const freeLeft = profile && !profile.isPaid ? Math.max(0, FREE_SAVES_LIMIT - profile.saveCount) : null;

  return (
    <div className="grid gap-4">
      {error && <Notice kind="error">{error}</Notice>}
      {copyResult && !copyResult.ok && <Notice kind="error">コピーできませんでした。</Notice>}
      {saved && <Notice kind="success">保存しました。</Notice>}

      <section aria-label="録音" className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line p-4">
          <label className="flex items-center gap-2 text-sub">
            <span className="shrink-0 text-muted">話す言語</span>
            <select value={lang} onChange={(e) => changeLang(e.target.value as LangCode)} className="field px-2">
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </label>
          {lang !== "ja-JP" && (
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sub">
              <input
                type="checkbox"
                checked={translate}
                onChange={(e) => {
                  setTranslate(e.target.checked);
                  translateRef.current = e.target.checked;
                }}
                className="h-6 w-6 accent-[rgb(var(--accent))]"
              />
              日本語に翻訳
            </label>
          )}
        </div>

        <textarea
          ref={textarea}
          value={idle ? text : joinText(text, interim)}
          readOnly={!idle || saving}
          onChange={(e) => setText(e.target.value)}
          aria-label="文字起こしの結果"
          placeholder="録音ボタンを押して話すと、ここに文字が表示されます。文字は後から直せます。"
          className="block h-[36dvh] min-h-[192px] w-full resize-none bg-surface p-4 text-body text-ink outline-none placeholder:text-muted focus-visible:shadow-[inset_0_0_0_3px_rgb(var(--accent))]"
        />

        <div className="flex justify-between gap-4 px-4 pb-2 text-note text-muted">
          <span role="status">
            {status === "recording" && "聞き取り中"}
            {status === "stopping" && "最後の言葉を確認しています"}
            {status === "idle" && pending > 0 && "翻訳中"}
            {tooLong && `${MAX_TEXT_LENGTH.toLocaleString()}文字を超えると保存できません`}
          </span>
          <span className="shrink-0">{text.length.toLocaleString()}文字</span>
        </div>

        <div className="flex flex-col items-center gap-2 border-t border-line px-4 py-6">
          <button
            type="button"
            onClick={status === "idle" ? start : stop}
            disabled={status === "stopping" || saving}
            aria-label={status === "idle" ? "録音を開始" : "録音を停止"}
            className={`flex h-20 w-20 items-center justify-center rounded-full transition-opacity active:opacity-70 disabled:opacity-40 ${
              status === "idle" ? "bg-accent text-on-accent" : "bg-danger text-on-danger"
            }`}
          >
            {status === "idle" ? <Mic size={32} aria-hidden /> : <Square size={32} aria-hidden fill="currentColor" />}
          </button>
          <span className="text-sub tabular-nums" aria-hidden>
            {status === "idle" ? "録音を開始" : formatTime(elapsed)}
          </span>
        </div>

        <div className="grid grid-cols-4 border-t border-line">
          <Action
            icon={copied ? <Check size={24} aria-hidden /> : <Copy size={24} aria-hidden />}
            label={copied ? "コピー済み" : "コピー"}
            disabled={!hasText && !interim}
            onClick={() => copy(joinText(text, interim))}
          />
          <Action
            icon={<Save size={24} aria-hidden />}
            label={saving ? "保存中" : "保存"}
            disabled={!hasText || !idle || saving || tooLong}
            onClick={save}
          />
          <Action
            icon={<Download size={24} aria-hidden />}
            label="書き出し"
            disabled={!hasText || !idle}
            onClick={() => downloadText(text.trim(), new Date())}
          />
          <Action
            icon={<Trash2 size={24} aria-hidden />}
            label="消去"
            disabled={!hasText || !idle || saving}
            onClick={() => setDialog("clear")}
          />
        </div>
      </section>

      {freeLeft !== null && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 text-sub text-muted">
          <span>{freeLeft > 0 ? `無料で保存できるのはあと${freeLeft}件` : "無料の保存枠は使用済み"}</span>
          <button type="button" className="text-link" onClick={() => setDialog("purchase")}>
            {PRICE_JPY}円で無制限にする
          </button>
        </div>
      )}

      <details className="text-sub text-muted">
        <summary className="flex min-h-[44px] cursor-pointer items-center underline underline-offset-4">
          うまく聞き取れない時は
        </summary>
        <ul className="list-disc space-y-2 pb-2 pl-6">
          <li>口元からマイクを15〜30cmほどに近づける</li>
          <li>端末の設定で、マイクの入力音量を上げる</li>
          <li>周りの音が少ない場所で話す</li>
          <li>「話す言語」が合っているか確かめる</li>
        </ul>
      </details>

      {dialog === "purchase" && <PurchaseDialog onClose={() => setDialog(null)} />}
      {dialog === "clear" && (
        <ConfirmDialog
          title="文章を消去しますか"
          message="保存していない文章は元に戻せません。"
          action="消去する"
          onConfirm={() => {
            setText("");
            setElapsed(0);
            setSaved(false);
            setDialog(null);
          }}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}

function Action(props: { icon: React.ReactNode; label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={props.disabled}
      className="flex min-h-[64px] flex-col items-center justify-center gap-1 text-note font-medium text-accent transition-colors hover:bg-accent-soft disabled:pointer-events-none disabled:text-muted disabled:opacity-50"
    >
      {props.icon}
      {props.label}
    </button>
  );
}
