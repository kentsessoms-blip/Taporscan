"use client";

import { useId, type ChangeEvent } from "react";
import { cityLabel, US_STATES, type CityChoice } from "@/lib/directory-location";

type Props = {
  cities: CityChoice[];
  className: string;
  initial?: string;
  value?: string;
  onChange?: (next: string) => void;
  label?: string;
};

/** Suggestions never restrict input to a list of enabled city pages. */
export function LocationField({ cities, initial, label, value, onChange, className }: Props) {
  const id = useId();
  return (
    <>
      <input name="where" list={id} type="search" autoComplete="off" maxLength={120}
        aria-label={label ?? "City, state or ZIP code"} placeholder="City, state or ZIP"
        {...(value == null ? { defaultValue: initial ?? "" } : { value, onChange: (e: ChangeEvent<HTMLInputElement>) => onChange?.(e.currentTarget.value) })}
        className={className} />
      <datalist id={id}>
        {Object.entries(US_STATES).map(([code,name]) => <option key={code} value={name}>{code}</option>)}
        {cities.slice(0,100).map(c => <option key={c.slug} value={cityLabel(c)} />)}
      </datalist>
    </>
  );
}
