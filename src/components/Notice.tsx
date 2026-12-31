import { CircleAlert, CircleCheck } from "lucide-react";

export default function Notice({ kind, children }: { kind: "error" | "success"; children: React.ReactNode }) {
  const Icon = kind === "error" ? CircleAlert : CircleCheck;
  return (
    <div role={kind === "error" ? "alert" : "status"} className="card flex items-start gap-2 p-4 text-sub">
      <Icon
        size={24}
        aria-hidden
        className={`shrink-0 ${kind === "error" ? "text-danger" : "text-accent"}`}
      />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
