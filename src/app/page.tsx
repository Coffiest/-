import Link from "next/link";
import Brand from "@/components/Brand";
import Footer from "@/components/Footer";
import { FREE_SAVES_LIMIT, PRICE_JPY } from "@/lib/plan";

const features = [
  ["話しながら読める", "声がその場で文字になります。聞き間違いは、録音を止めてからそのまま直せます。"],
  ["外国語は日本語で", "英語、中国語、韓国語など10の言語設定に対応。日本語に翻訳しながら記録できます。"],
  ["あとから見つかる", "保存した記録は言葉で検索できます。コピーやテキストファイルへの書き出しもできます。"],
];

const questions = [
  ["どのブラウザで使えますか", "Google ChromeとMicrosoft Edgeをおすすめします。音声認識に対応していないブラウザでは録音できません。"],
  ["録音した音声は残りますか", "LogicVoiceは音声を保存しません。ただし、ブラウザによっては音声を文字にするため、ブラウザの提供会社のサーバーへ音声が送られます。"],
  ["無料でどこまで使えますか", `録音、翻訳、コピー、書き出しは無料です。アプリ内への保存は${FREE_SAVES_LIMIT}件まで無料で、それ以上は${PRICE_JPY}円の買い切りです。`],
];

export default function Home() {
  return (
    <>
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 pt-[max(16px,env(safe-area-inset-top))]">
        <Brand href="/" />
        <Link href="/login" className="text-link text-sub">ログイン</Link>
      </header>

      <main>
        <section className="mx-auto grid max-w-5xl items-center gap-12 px-4 py-12 md:grid-cols-[1fr_360px] md:py-16">
          <div>
            <h1 className="text-[36px] font-bold leading-[48px] md:text-[52px] md:leading-[68px]">
              話した言葉を、そのまま文字に。
            </h1>
            <p className="mt-6 max-w-md text-muted">
              会議のメモも、思いつきも、外国語の聞き取りも。ボタンを1つ押して話すだけで、文章として残せます。
            </p>
            <div className="mt-8">
              <Link href="/login?mode=signup" className="button-primary">無料で始める</Link>
            </div>
            <p className="mt-4 text-note text-muted">Google ChromeまたはMicrosoft Edgeで利用できます</p>
          </div>
          <picture>
            <source srcSet="/screen-dark.webp" media="(prefers-color-scheme: dark)" />
            <img
              src="/screen-light.webp"
              alt="録音中のLogicVoice。話した内容が画面に文字で表示されている"
              width={780}
              height={1448}
              className="mx-auto w-full max-w-[320px] rounded-[32px] border border-line md:max-w-none"
            />
          </picture>
        </section>

        <section aria-label="できること" className="border-y border-line bg-surface">
          <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 md:grid-cols-3">
            {features.map(([title, body]) => (
              <div key={title}>
                <h2 className="text-title font-bold">{title}</h2>
                <p className="mt-2 text-muted">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="price" className="mx-auto max-w-5xl px-4 py-16">
          <h2 id="price" className="text-large font-bold">料金は、必要になった時に一度だけ</h2>
          <dl className="mt-6 max-w-2xl divide-y divide-line border-y border-line">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 py-4">
              <dt>録音、翻訳、コピー、書き出しと、{FREE_SAVES_LIMIT}件の保存</dt>
              <dd className="text-title font-bold">無料</dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 py-4">
              <dt>件数の制限がない保存</dt>
              <dd className="text-title font-bold">{PRICE_JPY}円<span className="ml-2 text-sub font-normal text-muted">税込・買い切り</span></dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="faq" className="mx-auto max-w-5xl px-4 pb-16">
          <h2 id="faq" className="text-large font-bold">よくある質問</h2>
          <dl className="mt-6 grid max-w-2xl gap-6">
            {questions.map(([q, a]) => (
              <div key={q}>
                <dt className="font-bold">{q}</dt>
                <dd className="mt-2 text-muted">{a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
      <Footer />
    </>
  );
}
