"use client";

import Dialog from "./Dialog";

interface Props {
  title: string;
  message: string;
  action: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export default function ConfirmDialog({ title, message, action, busy, onConfirm, onClose }: Props) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p className="mb-6 text-sub text-muted">{message}</p>
      <div className="grid gap-2">
        <button type="button" onClick={onConfirm} disabled={busy} className="button-danger">
          {action}
        </button>
        <button type="button" onClick={onClose} disabled={busy} autoFocus className="button-secondary">
          キャンセル
        </button>
      </div>
    </Dialog>
  );
}
