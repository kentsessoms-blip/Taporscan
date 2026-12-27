import { groupedCategories } from "@/lib/category-catalog";

type Props =
  | { mode: "slug"; categories: { slug: string; name: string }[] }
  | { mode: "id"; categories: { id: string; slug?: string; name: string }[] };

export function CategoryOptions(props: Props) {
  const options = props.mode === "id"
    ? props.categories.map(({ id, slug, name }) => ({ value: id, slug, name }))
    : props.categories.map(({ slug, name }) => ({ value: slug, slug, name }));
  return groupedCategories(options).map(group => (
    <optgroup key={group.name} label={group.name}>
      {group.items.map(item => <option key={item.value} value={item.value}>{item.name}</option>)}
    </optgroup>
  ));
}
