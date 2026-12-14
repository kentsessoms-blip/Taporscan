export type PlatformBrand = {
  key: string;
  name: string;
  mark: string;
  color: string;
  tint: string;
  border: string;
  gradient?: string;
  gradientText?: boolean;
};

const BRANDS: PlatformBrand[] = [
  {
    key: "google",
    name: "Google",
    mark: "G",
    color: "#4285F4",
    tint: "#F1F6FF",
    border: "#D7E6FF",
    gradient: "linear-gradient(135deg, #4285F4 0 25%, #EA4335 25% 50%, #FBBC05 50% 75%, #34A853 75% 100%)",
    gradientText: true,
  },
  { key: "facebook", name: "Facebook", mark: "f", color: "#1877F2", tint: "#EEF5FF", border: "#D2E5FF" },
  { key: "yelp", name: "Yelp", mark: "Y", color: "#FF1A1A", tint: "#FFF1F1", border: "#FFD2D2" },
  {
    key: "instagram",
    name: "Instagram",
    mark: "IG",
    color: "#FFFFFF",
    tint: "#FFF1F6",
    border: "#FFD3E2",
    gradient: "linear-gradient(135deg, #833AB4 0%, #C13584 38%, #FD1D1D 68%, #FCB045 100%)",
  },
  { key: "linkedin", name: "LinkedIn", mark: "in", color: "#0A66C2", tint: "#EEF6FF", border: "#D3E7FA" },
  { key: "tiktok", name: "TikTok", mark: "TT", color: "#111111", tint: "#F5F5F5", border: "#E4E4E4" },
  { key: "youtube", name: "YouTube", mark: "▶", color: "#FF0000", tint: "#FFF2F2", border: "#FFD5D5" },
  { key: "whatsapp", name: "WhatsApp", mark: "W", color: "#1FAF5A", tint: "#EFFBF3", border: "#CFF1DB" },
  { key: "tripadvisor", name: "Tripadvisor", mark: "TA", color: "#0B7A61", tint: "#EEFAF6", border: "#C8EFE3" },
  { key: "trustpilot", name: "Trustpilot", mark: "★", color: "#00A87A", tint: "#ECFBF6", border: "#C8F1E3" },
  { key: "bing", name: "Bing", mark: "b", color: "#008373", tint: "#ECFAF8", border: "#C7EFEA" },
  { key: "yahoo", name: "Yahoo", mark: "Y!", color: "#6001D2", tint: "#F6F0FF", border: "#E2D1FF" },
  { key: "apple", name: "Apple Maps", mark: "M", color: "#007AFF", tint: "#EFF7FF", border: "#D3E8FF" },
  { key: "bbb", name: "BBB", mark: "BBB", color: "#005A9C", tint: "#EEF5FB", border: "#CFE2F2" },
  { key: "chatgpt", name: "ChatGPT", mark: "AI", color: "#0E9F7E", tint: "#ECFAF6", border: "#C9F0E5" },
  { key: "x", name: "X", mark: "X", color: "#111111", tint: "#F5F5F5", border: "#E2E2E2" },
  { key: "pinterest", name: "Pinterest", mark: "P", color: "#E60023", tint: "#FFF0F2", border: "#FFD2D9" },
  { key: "nextdoor", name: "Nextdoor", mark: "N", color: "#8ED500", tint: "#F5FBEA", border: "#E2F3C4" },
  { key: "yellowpages", name: "YellowPages", mark: "YP", color: "#FFD100", tint: "#FFFBEA", border: "#F7E9A8" },
  { key: "angi", name: "Angi", mark: "A", color: "#FF5A1F", tint: "#FFF3EE", border: "#FFD8C9" },
  { key: "foursquare", name: "Foursquare", mark: "4", color: "#F94877", tint: "#FFF0F4", border: "#FFD2DF" },
];

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function getPlatformBrand(platform: string): PlatformBrand {
  const key = normalize(platform);
  if (key.includes("google") || key.includes("gmb") || key === "g") return BRANDS[0];
  if (key.includes("facebook") || key.includes("meta") || key === "fb") return BRANDS[1];
  if (key.includes("yelp")) return BRANDS[2];
  if (key.includes("instagram") || key === "ig") return BRANDS[3];
  if (key.includes("linkedin")) return BRANDS[4];
  if (key.includes("tiktok") || key.includes("tik tok")) return BRANDS[5];
  if (key.includes("youtube")) return BRANDS[6];
  if (key.includes("whatsapp") || key.includes("whats app")) return BRANDS[7];
  if (key.includes("tripadvisor") || key.includes("trip advisor")) return BRANDS[8];
  if (key.includes("trustpilot") || key.includes("trust pilot")) return BRANDS[9];
  if (key.includes("bing")) return BRANDS[10];
  if (key.includes("yahoo")) return BRANDS[11];
  if (key.includes("apple")) return BRANDS[12];
  if (key.includes("bbb") || key.includes("better business")) return BRANDS[13];
  if (key.includes("chatgpt") || key.includes("openai")) return BRANDS[14];
  if (key === "x" || key.includes("twitter")) return BRANDS[15];
  if (key.includes("pinterest")) return BRANDS[16];
  if (key.includes("nextdoor")) return BRANDS[17];
  if (key.includes("yellow pages") || key.includes("yellowpages")) return BRANDS[18];
  if (key.includes("angi") || key.includes("angie")) return BRANDS[19];
  if (key.includes("foursquare") || key.includes("four square")) return BRANDS[20];

  return {
    key: "other",
    name: platform.trim() || "Platform",
    mark: platform.trim().slice(0, 2).toUpperCase() || "•",
    color: "#0B5CFF",
    tint: "#EFF4FF",
    border: "#D7E2FF",
  };
}
