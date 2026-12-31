const NO_SPACE = /[\s\u3000-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/;

/** 認識結果をつなぐ。英語や韓国語など、単語を空白で区切る言語だけ間に空白を入れる */
export function joinText(before: string, next: string): string {
  if (!before || !next) return before + next;
  if (NO_SPACE.test(before[before.length - 1]) || NO_SPACE.test(next[0])) return before + next;
  return `${before} ${next}`;
}

export function downloadText(text: string, date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `logicvoice_${day}.txt`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
