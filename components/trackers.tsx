"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

export function ViewTracker({ businessId, source = "profile" }: { businessId: string; source?: string }) {
  useEffect(() => {
    const key = `tos_view_${businessId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    fetch("/api/track/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessId, source }),
    }).catch(() => undefined);
  }, [businessId, source]);
  return null;
}

export function ShareButton({ title, url }: { title: string; url?: string }) {
  const { toast } = useToast();
  async function share() {
    const target = url ?? window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url: target });
        return;
      } catch {
        // fall through to clipboard
      }
    }
    await navigator.clipboard.writeText(target);
    toast({ title: "Link copied", description: "Share this profile with a neighbor.", tone: "success" });
  }
  return (
    <Button type="button" variant="outline" onClick={share}>
      <Share2 className="h-4 w-4" /> Share
    </Button>
  );
}

export function CopyButton({
  value,
  label = "Copy",
  className,
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  async function copy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    toast({ title: "Copied to clipboard", tone: "success" });
    window.setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button type="button" onClick={copy} className={buttonClasses({ variant: "outline", size: "sm", className })}>
      {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : label}
    </button>
  );
}
