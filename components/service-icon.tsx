import { catalogEntry } from "@/lib/category-catalog";
import { CategoryIcon } from "@/components/logo";

export function ServiceIcon({ slug, name, icon }: { slug: string; name: string; icon: string }) {
  return <CategoryIcon name={catalogEntry({ slug, name })?.icon ?? icon} className="h-4 w-4 shrink-0" />;
}
