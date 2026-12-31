import Link from "next/link";
import { version } from "../../package.json";

const links = [
  ["/terms", "利用規約"],
  ["/privacy", "プライバシーポリシー"],
  ["/legal", "特定商取引法に基づく表記"],
];

export default function Footer() {
  return (
    <footer className="mx-auto w-full max-w-5xl px-4 py-8 text-note text-muted">
      <nav aria-label="規約" className="flex flex-wrap gap-x-6">
        {links.map(([href, label]) => (
          <Link key={href} href={href} className="inline-flex min-h-[44px] items-center hover:underline">
            {label}
          </Link>
        ))}
      </nav>
      <p>LogicVoice v{version} © 2026 なおゆき</p>
    </footer>
  );
}
