import { listCategories } from "~/features/categories/services/category-service";
import { LimitFormDialog } from "~/features/limits/components/limit-form-dialog";

/** Server Component: busca as categorias de despesa e monta o diálogo. */
export async function LimitsFormLoader() {
	const categories = await listCategories();
	return (
		<LimitFormDialog
			options={{ categories: categories.filter((c) => c.kind === "expense") }}
		/>
	);
}
