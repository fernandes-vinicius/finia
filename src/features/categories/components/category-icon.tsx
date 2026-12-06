import type { Category } from "~/features/categories/types/category-types";
import { categoryIcons } from "~/features/categories/utils/category-icons";
import { IconBadge } from "~/shared/components/icon-badge";
import { CircleIcon } from "~/shared/components/icons";

type CategoryIconProps = {
	category: Category | null;
	size?: "sm" | "md";
};

/** Tile da categoria, tingido pelo tipo (receita lima, despesa laranja). */
export function CategoryIcon({ category, size }: CategoryIconProps) {
	if (!category)
		return <IconBadge icon={CircleIcon} tone="neutral" size={size} />;
	return (
		<IconBadge
			icon={categoryIcons[category.icon]}
			tone={category.kind === "income" ? "income" : "expense"}
			size={size}
		/>
	);
}
