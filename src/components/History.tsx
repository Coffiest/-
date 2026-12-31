"use client";

import { Check, Copy, Download, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { downloadText } from "@/lib/text";
import { deleteTranscription, watchTranscriptions, type Transcription } from "@/lib/userData";
import ConfirmDialog from "./ConfirmDialog";
import Loading from "./Loading";
import Notice from "./Notice";
import { useClipboard } from "./useClipboard";

const PREVIEW_LENGTH = 120;
const dateFormat = new Intl.DateTimeFormat("ja-JP", { dateStyle: "medium", timeStyle: "short" });

/** limitを渡すと新しい順にその件数だけ、検索なしで表示する */
export default function History({ limit }: { limit?: number }) {
  const { user } = useAuth();
  const [items, setItems] = useState<Transcription[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const [deleting, setDeleting] = useState<Transcription | null>(null);
  const [error, setError] = useState("");
  const { result, copy } = useClipboard();

  useEffect(() => {
    if (!user) return;
    return watchTranscriptions(user.uid, setItems, () => setLoadFailed(true));
  }, [user]);

  if (loadFailed) {
    return <Notice kind="error">履歴を読み込めませんでした。ページを再読み込みしてください。</Notice>;
  }
  if (!items) return <Loading />;
  if (items.length === 0) {
    return (
      <p className="card p-6 text-sub text-muted">
        保存した文字起こしはまだありません。録音して「保存」を押すと、ここに残ります。
      </p>
    );
  }

  const word = search.trim().toLowerCase();
  const shown = limit
    ? items.slice(0, limit)
    : items.filter((item) => item.text.toLowerCase().includes(word));

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const remove = () => {
    if (!user || !deleting) return;
    setError("");
    deleteTranscription(user.uid, deleting.id).catch(() =>
      setError("削除できませんでした。もう一度試してください。")
    );
    setDeleting(null);
  };

  return (
    <div className="grid gap-4">
      {!limit && (
        <div className="relative">
          <Search size={24} aria-hidden className="pointer-events-none absolute left-4 top-3 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="履歴を検索"
            aria-label="履歴を検索"
            className="field pl-12"
          />
        </div>
      )}
      {error && <Notice kind="error">{error}</Notice>}
      {result && !result.ok && <Notice kind="error">コピーできませんでした。</Notice>}
      {shown.length === 0 && (
        <p className="py-8 text-center text-sub text-muted">「{search.trim()}」を含む記録はありません。</p>
      )}

      <ul className="grid gap-4">
        {shown.map((item) => {
          const long = item.text.length > PREVIEW_LENGTH;
          const open = expanded.has(item.id) || !long;
          const copied = result?.ok && result.key === item.id;
          return (
            <li key={item.id} className="card px-4 pb-4 pt-2">
              <div className="flex items-center">
                <time dateTime={item.createdAt.toISOString()} className="mr-auto text-note text-muted">
                  {dateFormat.format(item.createdAt)}
                </time>
                <button type="button" className="icon-button" onClick={() => copy(item.text, item.id)} aria-label={copied ? "コピーしました" : "コピー"}>
                  {copied ? <Check size={24} aria-hidden className="text-accent" /> : <Copy size={24} aria-hidden />}
                </button>
                <button type="button" className="icon-button" onClick={() => downloadText(item.text, item.createdAt)} aria-label="ダウンロード">
                  <Download size={24} aria-hidden />
                </button>
                <button type="button" className="icon-button -mr-2" onClick={() => setDeleting(item)} aria-label="削除">
                  <Trash2 size={24} aria-hidden />
                </button>
              </div>
              <p className="whitespace-pre-wrap break-words">
                {open ? item.text : `${item.text.slice(0, PREVIEW_LENGTH)}…`}
              </p>
              {long && (
                <button type="button" className="text-link -mb-2 text-sub" onClick={() => toggle(item.id)} aria-expanded={open}>
                  {open ? "折りたたむ" : "全文を表示"}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {deleting && (
        <ConfirmDialog
          title="この記録を削除しますか"
          message="削除した記録は元に戻せません。"
          action="削除する"
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
