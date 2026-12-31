import Image from "next/image";
import Link from "next/link";

export default function Brand({ href }: { href: string }) {
  return (
    <Link href={href} className="inline-flex min-h-[44px] items-center gap-2 text-body font-bold">
      <Image src="/icon-192.png" alt="" width={32} height={32} className="rounded-lg" />
      LogicVoice
    </Link>
  );
}
