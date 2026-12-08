import type { Category } from "~/features/categories/types/category-types";

/** Categorias criadas para toda conta nova (a pessoa pode ajustar depois). */
export const defaultCategories: Omit<Category, "id">[] = [
	{ name: "Alimentação", kind: "expense", icon: "utensils", color: "chart-3" },
	{
		name: "Supermercado",
		kind: "expense",
		icon: "shopping-cart",
		color: "chart-2",
	},
	{ name: "Casa", kind: "expense", icon: "house", color: "chart-4" },
	{ name: "Transporte", kind: "expense", icon: "car", color: "chart-1" },
	{ name: "Saúde", kind: "expense", icon: "heart-pulse", color: "chart-3" },
	{
		name: "Assinaturas",
		kind: "expense",
		icon: "smartphone",
		color: "chart-2",
	},
	{ name: "Compras", kind: "expense", icon: "shopping-bag", color: "chart-4" },
	{
		name: "Educação",
		kind: "expense",
		icon: "graduation-cap",
		color: "chart-1",
	},
	{ name: "Lazer", kind: "expense", icon: "sparkles", color: "chart-2" },
	{ name: "Impostos", kind: "expense", icon: "landmark", color: "chart-5" },
	{ name: "Empréstimos", kind: "expense", icon: "receipt", color: "chart-3" },
	{ name: "Salário", kind: "income", icon: "briefcase", color: "chart-1" },
	{ name: "Renda extra", kind: "income", icon: "banknote", color: "chart-2" },
	{
		name: "Investimentos",
		kind: "income",
		icon: "piggy-bank",
		color: "chart-4",
	},
];
