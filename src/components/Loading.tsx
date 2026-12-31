import { LoaderCircle } from "lucide-react";

export default function Loading({ fullScreen = false }: { fullScreen?: boolean }) {
  return (
    <div role="status" className={`flex items-center justify-center gap-2 text-sub text-muted ${fullScreen ? "min-h-dvh" : "py-16"}`}>
      <LoaderCircle size={24} aria-hidden className="animate-spin" />
      読み込み中
    </div>
  );
}
