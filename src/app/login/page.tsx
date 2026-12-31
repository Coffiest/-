import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
import Brand from "@/components/Brand";
import Footer from "@/components/Footer";
import RedirectIfLoggedIn from "@/components/RedirectIfLoggedIn";

export const metadata: Metadata = { title: "ログイン" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { mode } = await searchParams;
  return (
    <div className="flex min-h-dvh flex-col">
      <RedirectIfLoggedIn />
      <main className="mx-auto w-full max-w-md flex-1 px-4 py-8 sm:py-16">
        <div className="mb-6">
          <Brand href="/" />
        </div>
        <AuthForm initialMode={mode === "signup" ? "signup" : "login"} />
      </main>
      <Footer />
    </div>
  );
}
