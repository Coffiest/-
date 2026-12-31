"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { resetPassword, signIn, signInWithGoogle, signUp } from "@/contexts/AuthContext";
import Notice from "./Notice";

export type AuthMode = "login" | "signup" | "reset";

const LABELS: Record<AuthMode, string> = {
  login: "ログイン",
  signup: "新規登録",
  reset: "パスワードの再設定",
};

const ERRORS: Record<string, string> = {
  "auth/invalid-credential": "メールアドレスまたはパスワードが違います。",
  "auth/wrong-password": "メールアドレスまたはパスワードが違います。",
  "auth/user-not-found": "メールアドレスまたはパスワードが違います。",
  "auth/invalid-email": "メールアドレスの形が正しくありません。",
  "auth/email-already-in-use": "このメールアドレスは登録済みです。ログインしてください。",
  "auth/weak-password": "パスワードをもっと長く、推測されにくいものにしてください。",
  "auth/password-does-not-meet-requirements": "パスワードをもっと長く、推測されにくいものにしてください。",
  "auth/too-many-requests": "試した回数が多すぎます。しばらく待ってからやり直してください。",
  "auth/network-request-failed": "通信できませんでした。接続を確認してください。",
  "auth/user-disabled": "このアカウントは利用が停止されています。",
};
const CANCELLED = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"];

export default function AuthForm({ initialMode }: { initialMode: AuthMode }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const changeMode = (next: AuthMode) => {
    setMode(next);
    setError("");
    setResetSent(false);
  };

  // 成功すると画面側がログインを検知して移動するため、ここでは移動しない
  const run = async (task: () => Promise<unknown>) => {
    setError("");
    setResetSent(false);
    setBusy(true);
    try {
      await task();
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      if (!CANCELLED.includes(code)) {
        console.error(err);
        setError(ERRORS[code] ?? "うまくいきませんでした。もう一度試してください。");
      }
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      if (mode === "login") return signIn(email, password);
      if (mode === "signup") return signUp(email, password);
      try {
        await resetPassword(email);
      } catch (err) {
        // 登録の有無を第三者に知られないよう、未登録でも同じ案内を出す
        if ((err as { code?: string }).code !== "auth/user-not-found") throw err;
      }
      setResetSent(true);
    });
  };

  return (
    <div className="card p-6">
      <h1 className="mb-6 text-title font-bold">{LABELS[mode]}</h1>

      <form onSubmit={submit} className="grid gap-4">
        {error && <Notice kind="error">{error}</Notice>}
        {resetSent && (
          <Notice kind="success">
            登録済みのアドレスであれば、再設定用のメールが届きます。迷惑メールも確認してください。
          </Notice>
        )}
        <label className="grid gap-2 text-sub font-medium">
          メールアドレス
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field"
          />
        </label>
        {mode !== "reset" && (
          <div className="grid gap-2">
            <label htmlFor="password" className="text-sub font-medium">
              パスワード
              {mode === "signup" && <span className="ml-2 font-normal text-muted">8文字以上</span>}
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                // 以前に6文字で登録した人もログインできるよう、長さは新規登録だけで求める
                minLength={mode === "signup" ? 8 : undefined}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field pr-14"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "パスワードを隠す" : "パスワードを表示"}
                className="icon-button absolute right-1 top-0.5"
              >
                {showPassword ? <EyeOff size={24} aria-hidden /> : <Eye size={24} aria-hidden />}
              </button>
            </div>
          </div>
        )}
        <button type="submit" disabled={busy} className="button-primary">
          {busy ? "処理中" : mode === "reset" ? "再設定メールを送る" : LABELS[mode]}
        </button>
      </form>

      {mode !== "reset" && (
        <button type="button" onClick={() => run(signInWithGoogle)} disabled={busy} className="button-secondary mt-4 w-full">
          <GoogleLogo />
          Googleで続ける
        </button>
      )}

      {mode === "signup" && (
        <p className="mt-4 text-note text-muted">
          登録すると、<Link href="/terms" className="underline">利用規約</Link>と
          <Link href="/privacy" className="underline">プライバシーポリシー</Link>に同意したことになります。
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-x-6 text-sub">
        {mode !== "login" && (
          <button type="button" className="text-link" onClick={() => changeMode("login")}>
            ログインに戻る
          </button>
        )}
        {mode === "login" && (
          <>
            <button type="button" className="text-link" onClick={() => changeMode("signup")}>
              新規登録
            </button>
            <button type="button" className="text-link" onClick={() => changeMode("reset")}>
              パスワードを忘れた
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}
