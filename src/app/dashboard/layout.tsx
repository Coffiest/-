"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import AppNav from "@/components/AppNav";
import Loading from "@/components/Loading";
import { useAuth } from "@/contexts/AuthContext";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  if (!user) return <Loading fullScreen />;

  return (
    <>
      <AppNav />
      <main className="mx-auto w-full max-w-3xl px-4 pb-[calc(88px+env(safe-area-inset-bottom))] pt-4 sm:py-8">
        {children}
      </main>
    </>
  );
}
