"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { buttonClasses } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export function AdminActionButton({
  endpoint,
  body,
  label,
  tone = "outline",
  confirm,
  method = "PATCH",
  className,
}: {
  endpoint: string;
  body: Record<string, unknown>;
  label: string;
  tone?: "primary" | "outline" | "danger" | "success" | "ghost";
  confirm?: string;
  method?: "PATCH" | "POST" | "DELETE";
  className?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    if (confirm && !window.confirm(confirm)) return;
    setPending(true);
    setError(null);
    try {
      const response = await fetch(endpoint, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Action failed.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Action failed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-0.5">
      <button type="button" onClick={run} disabled={pending} className={cn(buttonClasses({ variant: tone, size: "sm", className: "h-7 px-2 text-[10px]" }), className)}>
        {pending ? <Loader2 className="h-3 w-3 animate-spin" /> : null} {label}
      </button>
      {error ? <span className="text-[9px] font-semibold text-danger">{error}</span> : null}
    </span>
  );
}
