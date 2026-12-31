import type { Metadata } from "next";
import { absoluteUrl, getSiteUrl } from "@/lib/utils";
import type { Business, Category, City, Review } from "@/lib/db/schema";

export function buildMetadata({
  title,
  description,
  path,
  image,
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  noIndex?: boolean;
}): Metadata {
  const canonical = absoluteUrl(path);
  const imageUrl = image ? (absoluteUrl(image) ?? image) : absoluteUrl("/og.png");
  return {
    title,
    description,
    alternates: canonical ? { canonical } : undefined,
    robots: noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      title,
      description,
      type: "website",
      url: canonical,
      siteName: "TapOrScan",
      images: imageUrl ? [{ url: imageUrl }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}

export function websiteJsonLd() {
  const base = getSiteUrl();
  if (!base) return null;
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "TapOrScan",
    url: base,
    potentialAction: {
      "@type": "SearchAction",
      target: `${base}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function businessJsonLd({
  business,
  category,
  city,
  reviews,
  ratingAvg,
  reviewCount,
}: {
  business: Business;
  category: Category;
  city: City;
  reviews: Review[];
  ratingAvg: number;
  reviewCount: number;
}) {
  const url = absoluteUrl(`/business/${business.slug}`);
  const images = [business.coverUrl, business.logoUrl].filter(Boolean) as string[];
  const social = (business.socialLinks ?? []).map((link) => link.url);
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": url,
    name: business.name,
    description: business.description ?? business.tagline ?? undefined,
    url,
    telephone: business.phone ?? undefined,
    email: business.email ?? undefined,
    image: images.length ? images : undefined,
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address,
      addressLocality: city.name,
      addressRegion: city.stateCode || (city.state !== city.country ? city.state : undefined),
      postalCode: business.postalCode ?? undefined,
      addressCountry: city.countryCode,
    },
    geo:
      business.lat && business.lng
        ? { "@type": "GeoCoordinates", latitude: Number(business.lat), longitude: Number(business.lng) }
        : city.lat && city.lng
          ? { "@type": "GeoCoordinates", latitude: Number(city.lat), longitude: Number(city.lng) }
          : undefined,
    aggregateRating:
      reviewCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: ratingAvg,
            reviewCount,
            bestRating: 5,
            worstRating: 1,
          }
        : undefined,
    review: reviews.slice(0, 5).map((review) => ({
      "@type": "Review",
      author: { "@type": "Person", name: review.authorName },
      datePublished: review.createdAt.toISOString(),
      reviewRating: {
        "@type": "Rating",
        ratingValue: review.rating,
        bestRating: 5,
        worstRating: 1,
      },
      reviewBody: review.body,
    })),
    sameAs: social.length ? social : undefined,
    knowsAbout: category.name,
    openingHoursSpecification: (business.hours ?? [])
      .filter((entry) => !entry.closed)
      .map((entry) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: entry.day,
        opens: entry.open,
        closes: entry.close,
      })),
  };
}

export function cityJsonLd(city: City) {
  const url = absoluteUrl(`/cities/${city.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Place",
    "@id": url,
    name: city.name,
    description: city.description ?? `Local businesses and reviews in ${city.name}, ${city.state}.`,
    url,
    address: {
      "@type": "PostalAddress",
      addressLocality: city.name,
      addressRegion: city.stateCode || (city.state !== city.country ? city.state : undefined),
      postalCode: city.postalCode ?? undefined,
      addressCountry: city.countryCode,
    },
    geo:
      city.lat && city.lng
        ? { "@type": "GeoCoordinates", latitude: Number(city.lat), longitude: Number(city.lng) }
        : undefined,
    containedInPlace: city.state !== city.country ? {
      "@type": "AdministrativeArea",
      name: city.state,
      addressCountry: city.countryCode,
    } : undefined,
  };
}

export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
