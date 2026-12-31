import type { Metadata } from "next";
import Document from "@/components/Document";
import { getSeller } from "@/lib/server/config";

export const metadata: Metadata = { title: "プライバシーポリシー" };
export const dynamic = "force-dynamic";

export default function PrivacyPage() {
  const { email } = getSeller();
  return (
    <Document title="プライバシーポリシー" updated="2027年1月1日">
      <p>LogicVoice（以下「本サービス」）が扱う情報と、その使い方を説明します。</p>

      <h2>集める情報</h2>
      <ul>
        <li>メールアドレス。Googleでログインした場合は、Googleアカウントの名前とプロフィール画像のURLも含みます。</li>
        <li>利用者が「保存」を押した文字起こしの文章と、保存した日時・回数</li>
        <li>購入の状況。カード番号は決済会社のStripeが扱い、本サービスは受け取りません。</li>
      </ul>
      <p>本サービスは録音した音声を保存しません。</p>

      <h2>使う目的</h2>
      <ul>
        <li>ログイン、保存、購入の確認など、機能の提供</li>
        <li>問い合わせへの対応と、不正利用や不具合の調査</li>
      </ul>

      <h2>外部のサービスに送られる情報</h2>
      <ul>
        <li>
          音声：文字起こしにはブラウザの音声認識機能を使います。ブラウザによっては、音声がブラウザの提供会社のサーバーへ送られます。たとえばGoogle Chromeはサーバーで音声を認識します（
          <a href="https://developer.mozilla.org/docs/Web/API/SpeechRecognition">MDNの説明</a>）。
        </li>
        <li>翻訳する文章：「日本語に翻訳」を選んだ時だけ、認識した文章を翻訳サービスのMyMemory（Translated社）へ送ります。</li>
        <li>アカウントと保存した文章：Google社のFirebaseに保管します。</li>
        <li>購入の手続き：メールアドレスと利用者の識別番号をStripe社へ送ります。</li>
        <li>通信の記録：サイトの配信に使うVercel社のサーバーに、IPアドレスなどが記録されます。</li>
      </ul>
      <p>これらの会社のサーバーは、日本国外にある場合があります。人に知られて困る内容の録音や翻訳は避けてください。</p>

      <h2>広告とCookie</h2>
      <p>
        本サービスはGoogle AdSenseを利用しています。Googleなどの広告配信事業者は、Cookieを使い、利用者が本サービスや他のサイトを訪れた情報に基づいて広告を表示することがあります。
        <a href="https://adssettings.google.com/">Googleの広告設定</a>で、自分に合わせた広告を止められます。詳しくは
        <a href="https://policies.google.com/technologies/partner-sites">Googleの説明</a>を確認してください。
      </p>
      <p>また、ログイン状態と保存前の文章を保つため、ブラウザの保存領域を使います。</p>

      <h2>情報の削除</h2>
      <p>
        記録は「履歴」から1件ずつ、すべての情報は「アカウント」の「アカウントを削除する」から消せます。決済の記録は、法令や会計上の必要に応じてStripeに残ります。
      </p>

      <h2>第三者への提供</h2>
      <p>上に書いたサービスを利用する場合と、法令で求められた場合を除き、本人の同意なく個人情報を第三者に渡しません。</p>

      <h2>問い合わせ</h2>
      <p>
        開示、訂正、削除などの相談は{email ? <a href={`mailto:${email}`}>{email}</a> : "、現在準備中の窓口"}で受け付けます。内容を変更した時は、このページで知らせます。
      </p>
    </Document>
  );
}
