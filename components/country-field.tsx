"use client";

import { Globe2 } from "lucide-react";
import { countries } from "@/lib/countries";

export function CountryField({ value, onChange }: {
  value: string;
  onChange: (country: string) => void;
}) {
  return (
    <label className="inline-flex max-w-full items-center gap-2 rounded-xl border border-line bg-card px-3 text-xs font-medium text-foreground">
      <Globe2 aria-hidden className="h-4 w-4 shrink-0 text-brand" />
      <select name="country" aria-label="Country or territory" className="h-10 min-w-0 max-w-full bg-transparent"
        value={value} onChange={event => onChange(event.currentTarget.value)}>
        <option value="ALL">Worldwide</option>
        {countries.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
      </select>
    </label>
  );
}
