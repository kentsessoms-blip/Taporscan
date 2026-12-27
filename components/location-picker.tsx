"use client";

import { useState } from "react";
import { Check, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import { buttonClasses } from "@/components/ui/primitives";

type Location = { label: string; slug: string; address: string };

export function LocationPicker({ options }: { options: Location[] }) {
  const [selected, setSelected] = useState("");
  const [filter, setFilter] = useState("");
  const router = useRouter();
  const matches = options.filter(item =>
    (item.label + " " + item.address).toLowerCase().includes(filter.toLowerCase().trim()));
  return (
    <form className="mt-7" onSubmit={event => {
      event.preventDefault();
      const choice = matches.find(item => item.slug === selected);
      if (choice) router.push("/business/" + encodeURIComponent(choice.slug) + "#write-review");
    }}>
      {options.length > 6 && (
        <input type="search" aria-label="Filter locations" value={filter} placeholder="City, address or ZIP"
          onChange={e => { setFilter(e.target.value); setSelected(""); }}
          className="mb-4 w-full rounded-xl border border-line bg-card px-4 py-3 text-base" />
      )}
      <fieldset className="space-y-3">
        <legend className="sr-only">Choose a location for your review</legend>
        {matches.map(item => (
          <label key={item.slug} className={"flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-4 focus-within:ring-2 focus-within:ring-brand/50 " +
            (selected === item.slug ? "border-brand bg-brand/5" : "border-line bg-card")}>
            <input type="radio" className="sr-only" name="location" value={item.slug} required
              checked={selected === item.slug} onChange={() => setSelected(item.slug)} />
            <MapPin className="h-6 w-6 shrink-0 text-brand" aria-hidden />
            <span className="min-w-0 flex-1"><span className="block font-bold text-foreground">{item.label}</span>
              <span className="block text-sm text-muted">{item.address}</span></span>
            {selected === item.slug && <Check className="h-6 w-6 shrink-0 rounded-full bg-brand p-1 text-white" aria-hidden />}
          </label>
        ))}
      </fieldset>
      {!matches.length && <p role="status" className="py-5 text-center text-sm text-muted">No matching location. Try another city or address.</p>}
      <button type="submit" disabled={!selected} className={buttonClasses({ className:"mt-6 w-full disabled:opacity-50" })}>Leave a review</button>
    </form>
  );
}
