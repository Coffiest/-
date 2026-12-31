import Brand from "./Brand";
import Footer from "./Footer";

/** 規約など、文章が中心のページの共通の枠 */
export default function Document({ title, updated, children }: { title: string; updated?: string; children: React.ReactNode }) {
  return (
    <>
      <header className="mx-auto max-w-5xl px-4 pt-4">
        <Brand href="/" />
      </header>
      <main className="mx-auto max-w-2xl px-4 py-8 [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-2 [&_h2]:mt-8 [&_h2]:text-title [&_h2]:font-bold [&_li]:mt-2 [&_p]:mt-2 [&_ul]:list-disc [&_ul]:pl-6">
        <h1 className="text-large font-bold">{title}</h1>
        {updated && <p className="text-sub text-muted">最終更新日 {updated}</p>}
        {children}
      </main>
      <Footer />
    </>
  );
}
