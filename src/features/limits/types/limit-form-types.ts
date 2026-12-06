import type { Category } from "~/features/categories/types/category-types";
import type { SpendingLimit } from "~/features/limits/types/limit-types";

export type LimitFormState = {
	open: boolean;
	limit: SpendingLimit | null;
};

export type LimitFormOptions = {
	/** Só categorias de despesa. */
	categories: Category[];
};

export const limitPeriodLabels = {
	weekly: "Semanal",
	monthly: "Mensal",
} as const;
