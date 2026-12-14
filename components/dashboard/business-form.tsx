"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { ImageField } from "@/components/dashboard/image-field";
import { GalleryField } from "@/components/dashboard/gallery-field";
import { PlatformMark } from "@/components/platform-mark";
import { Button, Card, Input, Label, Textarea } from "@/components/ui/primitives";
import type { Business, DirectoryEntry, HoursEntry, LinkEntry, ServiceEntry } from "@/lib/db/schema";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export type BusinessOption = { id: string; name: string };

type FormState = {
  name: string;
  tagline: string;
  description: string;
  categoryId: string;
  cityId: string;
  address: string;
  postalCode: string;
  phone: string;
  email: string;
  website: string;
  bookingUrl: string;
  logoUrl: string;
  coverUrl: string;
  gallery: string[];
  hours: HoursEntry[];
  services: ServiceEntry[];
  socialLinks: LinkEntry[];
  directoryLinks: DirectoryEntry[];
  licenseNumber: string;
  licenseType: string;
  licenseState: string;
  insuranceCarrier: string;
  insuranceExpiry: string;
  yearsInBusiness: string;
  employees: string;
  serviceArea: string;
};

function initial(business?: Business | null): FormState {
  return {
    name: business?.name ?? "",
    tagline: business?.tagline ?? "",
    description: business?.description ?? "",
    categoryId: business?.categoryId ?? "",
    cityId: business?.cityId ?? "",
    address: business?.address ?? "",
    postalCode: business?.postalCode ?? "",
    phone: business?.phone ?? "",
    email: business?.email ?? "",
    website: business?.website ?? "",
    bookingUrl: business?.bookingUrl ?? "",
    logoUrl: business?.logoUrl ?? "",
    coverUrl: business?.coverUrl ?? "",
    gallery: business?.gallery ?? [],
    hours: DAYS.map((day) => business?.hours?.find((entry) => entry.day === day) ?? { day, open: "09:00", close: "17:00", closed: day === "Sunday" }),
    services: business?.services ?? [],
    socialLinks: business?.socialLinks ?? [],
    directoryLinks: business?.directoryLinks ?? [],
    licenseNumber: business?.licenseNumber ?? "",
    licenseType: business?.licenseType ?? "",
    licenseState: business?.licenseState ?? "",
    insuranceCarrier: business?.insuranceCarrier ?? "",
    insuranceExpiry: business?.insuranceExpiry ?? "",
    yearsInBusiness: business?.yearsInBusiness ? String(business.yearsInBusiness) : "",
    employees: business?.employees ?? "",
    serviceArea: business?.serviceArea ?? "",
  };
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="font-display text-base font-extrabold text-foreground">{title}</h2>
      {description ? <p className="mt-1 text-xs leading-5 text-muted">{description}</p> : null}
      <div className="mt-4 space-y-4">{children}</div>
    </Card>
  );
}

export function BusinessForm({
  business,
  categories,
  cities,
}: {
  business?: Business | null;
  categories: BusinessOption[];
  cities: BusinessOption[];
}) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => initial(business));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const payload = {
      ...form,
      tagline: form.tagline || undefined,
      postalCode: form.postalCode || undefined,
      phone: form.phone || undefined,
      email: form.email || undefined,
      website: form.website || undefined,
      bookingUrl: form.bookingUrl || undefined,
      logoUrl: form.logoUrl || undefined,
      coverUrl: form.coverUrl || undefined,
      licenseNumber: form.licenseNumber || undefined,
      licenseType: form.licenseType || undefined,
      licenseState: form.licenseState || undefined,
      insuranceCarrier: form.insuranceCarrier || undefined,
      insuranceExpiry: form.insuranceExpiry || undefined,
      yearsInBusiness: form.yearsInBusiness ? Number(form.yearsInBusiness) : undefined,
      employees: form.employees || undefined,
      serviceArea: form.serviceArea || undefined,
      services: form.services.filter((service) => service.name.trim()).map((service) => ({ name: service.name, description: service.description ?? "", price: service.price || undefined })),
      socialLinks: form.socialLinks.filter((link) => link.label.trim() && link.url.trim()),
      directoryLinks: form.directoryLinks
        .filter((link) => link.platform.trim() && link.url.trim())
        .map((link) => ({
          platform: link.platform.trim(),
          url: link.url.trim(),
          reviewUrl: link.reviewUrl?.trim() || undefined,
          rating: link.rating === undefined || Number.isNaN(Number(link.rating)) ? undefined : Number(link.rating),
          reviewCount: link.reviewCount === undefined ? undefined : Number(link.reviewCount),
        })),
    };
    try {
      const response = await fetch(business ? `/api/businesses/${business.id}` : "/api/businesses", {
        method: business ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { business?: { id: string }; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not save the profile.");
      const id = data.business?.id ?? business?.id;
      router.push(id ? `/dashboard?business=${id}` : "/dashboard");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save the profile.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <Section title="The basics" description="What customers see first in search, on city pages, and at the top of your profile.">
        <div><Label htmlFor="name">Business name</Label><Input id="name" value={form.name} onChange={(e) => set("name", e.target.value)} required placeholder="Sunridge Solar" /></div>
        <div><Label htmlFor="tagline">Tagline</Label><Input id="tagline" value={form.tagline} onChange={(e) => set("tagline", e.target.value)} maxLength={220} placeholder="Local solar, installed by people who live here." /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="categoryId">Primary category</Label>
            <select id="categoryId" value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)} required className="mt-1.5 h-11 w-full rounded-xl border border-line bg-card px-3.5 text-sm text-foreground outline-none focus:border-brand/50 focus:ring-4 focus:ring-brand/10">
              <option value="">Choose a category</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </div>
          <div>
            <Label htmlFor="cityId">City</Label>
            <select id="cityId" value={form.cityId} onChange={(e) => set("cityId", e.target.value)} required className="mt-1.5 h-11 w-full rounded-xl border border-line bg-card px-3.5 text-sm text-foreground outline-none focus:border-brand/50 focus:ring-4 focus:ring-brand/10">
              <option value="">Choose a city</option>
              {cities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
            </select>
          </div>
        </div>
        <div><Label htmlFor="description">Description</Label><Textarea id="description" value={form.description} onChange={(e) => set("description", e.target.value)} rows={5} required minLength={20} maxLength={8000} placeholder="What you do, who you serve, what makes your work different, and how customers can get started." /><p className="mt-1 text-[10px] text-muted">{form.description.length} characters · aim for 200–600</p></div>
      </Section>

      <Section title="Contact and location" description="Public contact details. Keep them current; stale listings lose trust.">
        <div><Label htmlFor="address">Street address</Label><Input id="address" value={form.address} onChange={(e) => set("address", e.target.value)} required placeholder="1200 4th Street" /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="postalCode">ZIP code</Label><Input id="postalCode" value={form.postalCode} onChange={(e) => set("postalCode", e.target.value)} /></div>
          <div><Label htmlFor="phone">Phone</Label><Input id="phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="(415) 555-0134" /></div>
          <div><Label htmlFor="email">Public email</Label><Input id="email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} /></div>
          <div><Label htmlFor="website">Website</Label><Input id="website" type="url" value={form.website} onChange={(e) => set("website", e.target.value)} placeholder="https://" /></div>
          <div><Label htmlFor="bookingUrl">Booking or quote URL</Label><Input id="bookingUrl" type="url" value={form.bookingUrl} onChange={(e) => set("bookingUrl", e.target.value)} placeholder="https://cal.com/..." /></div>
          <div><Label htmlFor="serviceArea">Service area</Label><Input id="serviceArea" value={form.serviceArea} onChange={(e) => set("serviceArea", e.target.value)} placeholder="Marin County, 30-mile radius" /></div>
        </div>
      </Section>

      <Section title="Photos" description="A strong cover and at least four gallery images make a listing feel real.">
        <div className="grid gap-4 sm:grid-cols-2">
          <ImageField label="Cover image" value={form.coverUrl} onValueChangeAction={(url) => set("coverUrl", url)} businessId={business?.id} hint="Wide image, at least 1600×900." />
          <ImageField label="Logo" value={form.logoUrl} onValueChangeAction={(url) => set("logoUrl", url)} businessId={business?.id} hint="Square mark on a plain background." />
        </div>
        <GalleryField value={form.gallery} onChangeAction={(urls) => set("gallery", urls)} businessId={business?.id} />
      </Section>

      <Section title="Hours" description="Customers use these to decide whether to call now or come by tomorrow.">
        <div className="space-y-2">
          {form.hours.map((entry, index) => (
            <div key={entry.day} className="grid grid-cols-[90px_1fr_1fr_auto] items-center gap-2 sm:grid-cols-[110px_1fr_1fr_80px]">
              <span className="text-xs font-semibold text-foreground">{entry.day.slice(0, 3)}</span>
              <input type="time" value={entry.open} disabled={entry.closed} onChange={(e) => set("hours", form.hours.map((item, i) => i === index ? { ...item, open: e.target.value } : item))} className="h-9 rounded-lg border border-line bg-card px-2 text-xs text-foreground disabled:opacity-40" />
              <input type="time" value={entry.close} disabled={entry.closed} onChange={(e) => set("hours", form.hours.map((item, i) => i === index ? { ...item, close: e.target.value } : item))} className="h-9 rounded-lg border border-line bg-card px-2 text-xs text-foreground disabled:opacity-40" />
              <label className="flex items-center gap-1.5 text-[11px] font-semibold text-muted"><input type="checkbox" checked={entry.closed} onChange={(e) => set("hours", form.hours.map((item, i) => i === index ? { ...item, closed: e.target.checked } : item))} /> Closed</label>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Services" description="Specific offers help search relevance and give customers a reason to call.">
        {form.services.map((service, index) => (
          <div key={index} className="grid gap-2 rounded-xl border border-line p-3 sm:grid-cols-[1fr_1.5fr_120px_auto]">
            <Input value={service.name} onChange={(e) => set("services", form.services.map((item, i) => i === index ? { ...item, name: e.target.value } : item))} placeholder="Service name" />
            <Input value={service.description} onChange={(e) => set("services", form.services.map((item, i) => i === index ? { ...item, description: e.target.value } : item))} placeholder="Short description" />
            <Input value={service.price ?? ""} onChange={(e) => set("services", form.services.map((item, i) => i === index ? { ...item, price: e.target.value } : item))} placeholder="From $199" />
            <button type="button" onClick={() => set("services", form.services.filter((_, i) => i !== index))} className="rounded-lg p-2 text-muted hover:bg-danger/10 hover:text-danger" aria-label="Remove service"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => set("services", [...form.services, { name: "", description: "" }])}><Plus className="h-3.5 w-3.5" /> Add service</Button>
      </Section>

      <Section title="All your business links" description="One page for your website, social profiles, online store, menus, booking, and review platforms. Customers see every link in your profile and digital card.">
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Social profiles</p>
          <div className="flex flex-wrap gap-1.5">
            {["Instagram", "TikTok", "Facebook", "LinkedIn", "YouTube", "WhatsApp", "Online Store", "Menu", "Book Appointment"].map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => set("socialLinks", [...form.socialLinks, { label, url: "" }])}
                className="rounded-full border border-line bg-card px-2.5 py-1 text-[10px] font-semibold text-muted transition hover:border-brand/30 hover:text-brand"
              >
                + {label}
              </button>
            ))}
          </div>
          {form.socialLinks.map((link, index) => (
            <div key={index} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
              <Input value={link.label} onChange={(e) => set("socialLinks", form.socialLinks.map((item, i) => i === index ? { ...item, label: e.target.value } : item))} placeholder="Instagram" />
              <Input value={link.url} onChange={(e) => set("socialLinks", form.socialLinks.map((item, i) => i === index ? { ...item, url: e.target.value } : item))} placeholder="https://instagram.com/..." />
              <button type="button" onClick={() => set("socialLinks", form.socialLinks.filter((_, i) => i !== index))} className="rounded-lg p-2 text-muted hover:bg-danger/10 hover:text-danger" aria-label="Remove social link"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => set("socialLinks", [...form.socialLinks, { label: "", url: "" }])}><Plus className="h-3.5 w-3.5" /> Add social profile</Button>
        </div>
        <div id="review-platforms" className="scroll-mt-24 space-y-2 border-t border-line pt-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Review platforms</p>
          <p className="text-[11px] leading-5 text-muted">
            These links power your Review HQ. Paste the page customers should land on, and the direct
            “write a review” URL when the platform provides one. TapOrScan copies the customer&apos;s
            review and opens these pages; each platform still requires the customer to post it.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {["Google", "Facebook", "Yelp", "Bing", "Yahoo", "Tripadvisor", "Trustpilot"].map((platform) => (
              <button
                key={platform}
                type="button"
                onClick={() => set("directoryLinks", [...form.directoryLinks, { platform, url: "", reviewUrl: "" }])}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2 py-1 text-[10px] font-semibold text-muted transition hover:border-brand/30 hover:text-foreground"
              >
                <PlatformMark platform={platform} size="xs" /> + {platform}
              </button>
            ))}
          </div>
          {form.directoryLinks.map((link, index) => (
            <div key={index} className="grid gap-2 rounded-xl border border-line bg-surface/40 p-3 sm:grid-cols-[1fr_1.6fr_1.6fr_70px_70px_auto]">
              <Input value={link.platform} onChange={(e) => set("directoryLinks", form.directoryLinks.map((item, i) => i === index ? { ...item, platform: e.target.value } : item))} placeholder="Google" />
              <Input value={link.url} onChange={(e) => set("directoryLinks", form.directoryLinks.map((item, i) => i === index ? { ...item, url: e.target.value } : item))} placeholder="Listing URL" />
              <Input value={link.reviewUrl ?? ""} onChange={(e) => set("directoryLinks", form.directoryLinks.map((item, i) => i === index ? { ...item, reviewUrl: e.target.value } : item))} placeholder="Direct review URL" />
              <Input value={link.rating ?? ""} onChange={(e) => set("directoryLinks", form.directoryLinks.map((item, i) => i === index ? { ...item, rating: e.target.value ? Number(e.target.value) : undefined } : item))} placeholder="Rating" />
              <Input value={link.reviewCount ?? ""} onChange={(e) => set("directoryLinks", form.directoryLinks.map((item, i) => i === index ? { ...item, reviewCount: e.target.value ? Number(e.target.value) : undefined } : item))} placeholder="Reviews" />
              <button type="button" onClick={() => set("directoryLinks", form.directoryLinks.filter((_, i) => i !== index))} className="rounded-lg p-2 text-muted hover:bg-danger/10 hover:text-danger" aria-label="Remove directory link"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => set("directoryLinks", [...form.directoryLinks, { platform: "", url: "", reviewUrl: "" }])}><Plus className="h-3.5 w-3.5" /> Add platform</Button>
        </div>
      </Section>

      <Section title="Credentials" description="Private evidence is uploaded on the verification page. These fields are public and help customers qualify you.">
        <div className="grid gap-4 sm:grid-cols-3">
          <div><Label htmlFor="licenseNumber">License number</Label><Input id="licenseNumber" value={form.licenseNumber} onChange={(e) => set("licenseNumber", e.target.value)} /></div>
          <div><Label htmlFor="licenseType">License type</Label><Input id="licenseType" value={form.licenseType} onChange={(e) => set("licenseType", e.target.value)} placeholder="General contractor" /></div>
          <div><Label htmlFor="licenseState">License state</Label><Input id="licenseState" value={form.licenseState} onChange={(e) => set("licenseState", e.target.value)} placeholder="CA" /></div>
          <div><Label htmlFor="insuranceCarrier">Insurance carrier</Label><Input id="insuranceCarrier" value={form.insuranceCarrier} onChange={(e) => set("insuranceCarrier", e.target.value)} /></div>
          <div><Label htmlFor="insuranceExpiry">Insurance expiry</Label><Input id="insuranceExpiry" type="date" value={form.insuranceExpiry} onChange={(e) => set("insuranceExpiry", e.target.value)} /></div>
          <div><Label htmlFor="yearsInBusiness">Years in business</Label><Input id="yearsInBusiness" type="number" min={0} max={200} value={form.yearsInBusiness} onChange={(e) => set("yearsInBusiness", e.target.value)} /></div>
          <div><Label htmlFor="employees">Team size</Label><Input id="employees" value={form.employees} onChange={(e) => set("employees", e.target.value)} placeholder="10–25" /></div>
        </div>
      </Section>

      {error ? <div className="flex items-start gap-2 rounded-xl border border-danger/20 bg-danger/5 p-3 text-xs font-semibold text-danger"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}</div> : null}

      <div className="sticky bottom-4 z-20 flex items-center justify-between gap-3 rounded-2xl border border-line bg-card/95 p-3 shadow-lift backdrop-blur">
        <p className="hidden text-[11px] text-muted sm:block">{business ? "Saving keeps your published status." : "New listings start as drafts until you submit them."}</p>
        <Button type="submit" disabled={pending} className="ml-auto">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} {business ? "Save profile" : "Create business"}</Button>
      </div>
    </form>
  );
}
