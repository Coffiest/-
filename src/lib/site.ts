export const SITE_NAME = "LogicVoice";
export const SITE_DESCRIPTION =
  "話した声をその場で文字にするWebアプリ。10の言語設定、日本語への翻訳、保存と検索ができます。";

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (productionHost ? `https://${productionHost}` : "http://localhost:3000");
