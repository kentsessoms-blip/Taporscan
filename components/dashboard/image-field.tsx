"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { Label } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export function ImageField({
  label,
  value,
  onValueChangeAction,
  businessId,
  hint,
  className,
}: {
  label: string;
  value?: string | null;
  onValueChangeAction: (url: string) => void;
  businessId?: string;
  hint?: string;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setUploading(true);
    setError(null);
    const body = new FormData();
    body.append("file", file);
    if (businessId) body.append("businessId", businessId);
    body.append("alt", label);
    try {
      const response = await fetch("/api/upload", { method: "POST", body });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) throw new Error(data.error ?? "Upload failed.");
      onValueChangeAction(data.url);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className={className}>
      <Label>{label}</Label>
      {value ? (
        <div className="group relative mt-1.5 overflow-hidden rounded-xl border border-line">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt={label} className="h-36 w-full object-cover" />
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-slate-950/50 opacity-0 transition group-hover:opacity-100">
            <button type="button" onClick={() => inputRef.current?.click()} className="rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-900">Replace</button>
            <button type="button" onClick={() => onValueChangeAction("")} className="rounded-lg bg-white/90 p-1.5 text-danger" aria-label="Remove image"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={cn("mt-1.5 flex h-36 w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-line bg-surface text-muted transition hover:border-brand/40 hover:text-brand", uploading && "pointer-events-none opacity-60")}
        >
          {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
          <span className="text-[11px] font-semibold">{uploading ? "Uploading..." : "Upload image"}</span>
          <span className="text-[10px]">WebP, JPG, or PNG · max 8 MB</span>
        </button>
      )}
      {hint ? <p className="mt-1 text-[10px] text-muted">{hint}</p> : null}
      {error ? <p className="mt-1 text-[10px] font-semibold text-danger">{error}</p> : null}
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
          event.target.value = "";
        }}
      />
    </div>
  );
}
