export const SUPPORTED_LANGUAGES = [
  { code: "ja-JP", label: "日本語" },
  { code: "en-US", label: "English (US)" },
  { code: "en-GB", label: "English (UK)" },
  { code: "zh-CN", label: "中文（简体）" },
  { code: "zh-TW", label: "中文（繁體）" },
  { code: "ko-KR", label: "한국어" },
  { code: "fr-FR", label: "Français" },
  { code: "de-DE", label: "Deutsch" },
  { code: "es-ES", label: "Español" },
  { code: "pt-BR", label: "Português (BR)" },
] as const;

export type LangCode = (typeof SUPPORTED_LANGUAGES)[number]["code"];

export interface SpeechHandlers {
  onInterim: (text: string) => void;
  onFinal: (text: string, lang: LangCode) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}

const FATAL_ERRORS: Record<string, string> = {
  "not-allowed": "マイクの使用が許可されていません。ブラウザの設定でこのサイトのマイクを許可してください。",
  "service-not-allowed": "このブラウザでは音声認識を利用できません。ChromeまたはEdgeで開いてください。",
  "audio-capture": "マイクが見つかりません。接続を確認してください。",
  "language-not-supported": "この言語は、お使いのブラウザの音声認識に対応していません。",
};
const RESTART_DELAY_MS = 200;
const STOP_TIMEOUT_MS = 2000;
const MAX_FAILURES = 5;

export function isSpeechSupported(): boolean {
  return "SpeechRecognition" in window || "webkitSpeechRecognition" in window;
}

/**
 * ブラウザの音声認識は無音などで勝手に終わるため、止めるまで自動でつなぎ直す。
 * 1つの録音につき1つ作り、使い回さない。
 */
export class SpeechRecognizer {
  private recognition: SpeechRecognition | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private stopping = false;
  private ended = false;
  private failures = 0;
  private interim = "";

  constructor(
    private readonly handlers: SpeechHandlers,
    private lang: LangCode
  ) {}

  start(): void {
    this.connect();
  }

  /** 録音中の言語変更。いったん区切り、つなぎ直した時に新しい言語になる */
  switchLang(lang: LangCode): void {
    this.lang = lang;
    this.recognition?.stop();
  }

  /** 最後の発話の確定を待ってから終わる */
  stop(): void {
    if (this.stopping) return;
    this.stopping = true;
    clearTimeout(this.timer);
    if (!this.recognition) return this.finish();
    this.timer = setTimeout(() => this.finish(), STOP_TIMEOUT_MS);
    this.recognition.stop();
  }

  /** 画面を離れる時に、通知を出さず即座に止める */
  dispose(): void {
    this.ended = true;
    clearTimeout(this.timer);
    this.recognition?.abort();
    this.recognition = null;
  }

  private connect(): void {
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    const lang = this.lang;
    const r = new Recognition();
    r.lang = lang;
    // Androidでは連続認識だと同じ文が重複して返ることがあるため、1文ずつ認識する
    r.continuous = !/Android/i.test(navigator.userAgent);
    r.interimResults = true;
    r.maxAlternatives = 1;

    r.onresult = (event) => {
      if (this.ended) return;
      this.failures = 0;
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const { transcript } = event.results[i][0];
        if (event.results[i].isFinal) this.handlers.onFinal(transcript, lang);
        else interim += transcript;
      }
      this.setInterim(interim);
    };

    r.onerror = (event) => {
      if (this.ended || event.error === "no-speech" || event.error === "aborted") return;
      const fatal = FATAL_ERRORS[event.error];
      if (fatal) {
        this.handlers.onError(fatal);
        this.stopping = true;
      } else {
        this.failures++;
      }
    };

    r.onend = () => {
      if (this.ended) return;
      this.recognition = null;
      // 確定前に途切れた言葉を捨てない
      if (this.interim) {
        this.handlers.onFinal(this.interim, lang);
        this.setInterim("");
      }
      if (this.stopping) return this.finish();
      this.scheduleReconnect();
    };

    this.recognition = r;
    try {
      r.start();
    } catch {
      this.recognition = null;
      this.failures++;
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (this.failures >= MAX_FAILURES) {
      this.handlers.onError("音声認識に接続できません。通信状態を確認して、もう一度録音してください。");
      return this.finish();
    }
    this.timer = setTimeout(() => this.connect(), RESTART_DELAY_MS * 2 ** this.failures);
  }

  private setInterim(text: string): void {
    this.interim = text;
    this.handlers.onInterim(text);
  }

  private finish(): void {
    if (this.ended) return;
    if (this.interim) this.handlers.onFinal(this.interim, this.lang);
    this.ended = true;
    clearTimeout(this.timer);
    this.recognition?.abort();
    this.recognition = null;
    this.handlers.onInterim("");
    this.handlers.onEnd();
  }
}
