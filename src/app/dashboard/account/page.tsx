import type { Metadata } from "next";
import Account from "@/components/Account";
import Footer from "@/components/Footer";

export const metadata: Metadata = { title: "アカウント" };

export default function AccountPage() {
  return (
    <>
      <h1 className="mb-4 text-large font-bold">アカウント</h1>
      <Account />
      <div className="-mx-4 mt-8">
        <Footer />
      </div>
    </>
  );
}
