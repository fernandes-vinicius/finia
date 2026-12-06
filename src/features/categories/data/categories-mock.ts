import type { Category } from "~/features/categories/types/category-types";

// Protótipo: substituído pelo seed/Prisma na fase de back-end.
export const categoriesMock: Category[] = [
	{
		id: "cat-food",
		name: "Alimentação",
		kind: "expense",
		icon: "utensils",
		color: "chart-3",
	},
	{
		id: "cat-market",
		name: "Supermercado",
		kind: "expense",
		icon: "shopping-cart",
		color: "chart-2",
	},
	{
		id: "cat-home",
		name: "Casa",
		kind: "expense",
		icon: "house",
		color: "chart-4",
	},
	{
		id: "cat-transport",
		name: "Transporte",
		kind: "expense",
		icon: "car",
		color: "chart-1",
	},
	{
		id: "cat-health",
		name: "Saúde",
		kind: "expense",
		icon: "heart-pulse",
		color: "chart-3",
	},
	{
		id: "cat-subscriptions",
		name: "Assinaturas",
		kind: "expense",
		icon: "smartphone",
		color: "chart-2",
	},
	{
		id: "cat-shopping",
		name: "Compras",
		kind: "expense",
		icon: "shopping-bag",
		color: "chart-4",
	},
	{
		id: "cat-taxes",
		name: "Impostos",
		kind: "expense",
		icon: "landmark",
		color: "chart-5",
	},
	{
		id: "cat-loan",
		name: "Empréstimos",
		kind: "expense",
		icon: "receipt",
		color: "chart-3",
	},
	{
		id: "cat-salary",
		name: "Salário",
		kind: "income",
		icon: "briefcase",
		color: "chart-1",
	},
	{
		id: "cat-extra",
		name: "Renda extra",
		kind: "income",
		icon: "sparkles",
		color: "chart-2",
	},
	{
		id: "cat-invest",
		name: "Investimentos",
		kind: "income",
		icon: "piggy-bank",
		color: "chart-4",
	},
];
