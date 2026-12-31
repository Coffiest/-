"use client";

import { FileText, Mic, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Brand from "./Brand";

const tabs = [
  { href: "/dashboard", label: "録音", Icon: Mic },
  { href: "/dashboard/history", label: "履歴", Icon: FileText },
  { href: "/dashboard/account", label: "アカウント", Icon: UserRound },
];

/** スマホは画面下のタブ、広い画面は上部のメニューになる */
export default function AppNav() {
  const pathname = usePathname();
  return (
    <header className="sm:sticky sm:top-0 sm:z-10 sm:border-b sm:border-line sm:bg-surface">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 pt-[max(8px,env(safe-area-inset-top))] sm:h-16 sm:pt-0">
        <Brand href="/dashboard" />
        <nav
          aria-label="メイン"
          className="fixed inset-x-0 bottom-0 z-10 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] sm:static sm:gap-2 sm:border-0 sm:pb-0"
        >
          {tabs.map(({ href, label, Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[56px] flex-1 flex-col items-center justify-center text-[12px] leading-4 sm:min-h-[44px] sm:flex-row sm:gap-2 sm:rounded-control sm:px-4 sm:text-sub ${
                  active ? "font-semibold text-accent sm:bg-accent-soft" : "text-muted"
                }`}
              >
                <Icon size={24} aria-hidden />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
