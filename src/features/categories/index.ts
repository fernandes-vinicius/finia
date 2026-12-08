// Barrel client-safe. Services (server-only) são importados pelo caminho direto.
export { CategoryFormDialog } from "~/features/categories/components/category-form-dialog";
export { CategoryFormProvider } from "~/features/categories/components/category-form-provider";
export { CategoryIcon } from "~/features/categories/components/category-icon";
export { CategoryList } from "~/features/categories/components/category-list";
export { NewCategoryButton } from "~/features/categories/components/new-category-button";
export type {
	Category,
	CategoryColor,
	CategoryIconName,
	CategoryKind,
	CategoryWithUsage,
} from "~/features/categories/types/category-types";
