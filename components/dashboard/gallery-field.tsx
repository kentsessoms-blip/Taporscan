"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { Label } from "@/components/ui/primitives";

export function GalleryField({
  value,
  onChangeAction,
  businessId,
}: {
  value: string[];
  onChangeAction: (urls: string[]) => void;
  businessId?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(files: FileList) {
    setUploading(true);
    setError(null);
    const next = [...value];
    try {
      for (const file of Array.from(files).slice(0, 8 - value.length)) {
        const body = new FormData();
        body.append("file", file);
        if (businessId) body.append("businessId", businessId);
        body.append("alt", "Business gallery");
        const response = await fetch("/api/upload", { method: "POST", body });
        const data = (await response.json()) as { url?: string; error?: string };
        if (!response.ok || !data.url) throw new Error(data.error ?? "Upload failed.");
        next.push(data.url);
      }
      onChangeAction(next);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <Label>Gallery</Label>
        <span className="text-[10px] text-muted">{value.length}/8</span>
      </div>
      <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {value.map((url) => (
          <div key={url} className="group relative overflow-hidden rounded-xl border border-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="Gallery" className="h-24 w-full object-cover" />
            <button type="button" onClick={() => onChangeAction(value.filter((item) => item !== url))} className="absolute right-1 top-1 rounded-md bg-slate-950/70 p-1 text-white opacity-0 transition group-hover:opacity-100" aria-label="Remove image"><X className="h-3 w-3" /></button>
          </div>
        ))}
        {value.length < 8 ? (
          <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} className="flex h-24 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line bg-surface text-muted hover:border-brand/40 hover:text-brand disabled:opacity-60">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
            <span className="text-[10px] font-semibold">{uploading ? "Uploading" : "Add photo"}</span>
          </button>
        ) : null}
      </div>
      {error ? <p className="mt-1 text-[10px] font-semibold text-danger">{error}</p> : null}
      <input ref={inputRef} type="file" multiple accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(event) => {
        if (event.target.files?.length) void upload(event.target.files);
        event.target.value = "";
      }} />
    </div>
  );
}
