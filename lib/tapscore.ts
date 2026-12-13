import type { Business, ScoreBreakdown } from "@/lib/db/schema";

type ScoreInput = {
  business: Pick<
    Business,
    | "description"
    | "tagline"
    | "logoUrl"
    | "coverUrl"
    | "gallery"
    | "hours"
    | "services"
    | "phone"
    | "website"
    | "address"
    | "socialLinks"
    | "directoryLinks"
    | "verificationLevel"
    | "yearsInBusiness"
    | "serviceArea"
  >;
  ratingAvg: number;
  reviewCount: number;
  responseRate: number;
  avgResponseHours: number | null;
  recentReviewCount: number;
};

export type TapScoreResult = {
  score: number;
  breakdown: ScoreBreakdown;
  suggestions: string[];
};

const verificationPoints: Record<string, number> = {
  NONE: 0,
  BASIC: 8,
  LICENSED: 16,
  INSURED: 21,
  FULL: 25,
};

export function calculateTapScore(input: ScoreInput): TapScoreResult {
  const { business } = input;
  const profileFields = [
    business.description,
    business.tagline,
    business.logoUrl,
    business.coverUrl,
    business.gallery?.length,
    business.hours?.length,
    business.services?.length,
    business.phone,
    business.website,
    business.address,
    business.socialLinks?.length,
    business.yearsInBusiness,
    business.serviceArea,
  ];
  const filled = profileFields.filter(Boolean).length;
  const profile = Math.round((filled / profileFields.length) * 20);

  const verification = verificationPoints[business.verificationLevel] ?? 0;

  const ratingPoints = Math.max(
    0,
    Math.min(10, Math.round(((input.ratingAvg - 3) / 2) * 10)),
  );
  const volumePoints = Math.max(0, Math.min(10, Math.round((input.reviewCount / 50) * 10)));
  const recencyPoints = input.recentReviewCount > 0 ? 5 : 0;
  const reviews = ratingPoints + volumePoints + recencyPoints;

  const responsePoints = Math.max(0, Math.min(10, Math.round((input.responseRate / 100) * 10)));
  const speedPoints =
    input.avgResponseHours == null
      ? 0
      : input.avgResponseHours <= 24
        ? 5
        : input.avgResponseHours <= 72
          ? 3
          : 1;
  const responsiveness = responsePoints + speedPoints;

  const directoryPoints = Math.min(8, (business.directoryLinks?.length ?? 0) * 2.5);
  const socialPoints = Math.min(4, (business.socialLinks?.length ?? 0) * 1.5);
  const websitePoints = business.website ? 3 : 0;
  const reach = Math.round(directoryPoints + socialPoints + websitePoints);

  const breakdown: ScoreBreakdown = {
    profile,
    verification,
    reviews,
    responsiveness,
    reach,
  };
  const score = Math.max(0, Math.min(100, profile + verification + reviews + responsiveness + reach));

  const suggestions: string[] = [];
  if (profile < 18) suggestions.push("Complete your description, hours, services, and photo gallery.");
  if (verification < 25) suggestions.push("Add license and insurance evidence to reach Full verification.");
  if (input.reviewCount < 20) suggestions.push("Ask recent customers to leave a review with a QR code.");
  if (input.responseRate < 80) suggestions.push("Reply to every review to improve your response rate.");
  if ((business.directoryLinks?.length ?? 0) < 4)
    suggestions.push("Link your Google, Yelp, Facebook, and Bing profiles.");
  if ((business.socialLinks?.length ?? 0) < 3)
    suggestions.push("Add at least three social profiles to your business page.");

  return { score, breakdown, suggestions };
}
