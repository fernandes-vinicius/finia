import { categoriesMock } from "~/features/categories/data/categories-mock";
import type { SpendingLimit } from "~/features/limits/types/limit-types";

const category = (id: string) =>
	categoriesMock.find((item) => item.id === id) ?? null;

// Protótipo: substituído pelo CRUD de limites (Prisma) na fase de back-end.
export const limitsMock: SpendingLimit[] = [
	{
		id: "lim-food",
		name: "Restaurante e delivery",
		amountCents: 10000,
		period: "weekly",
		category: category("cat-food"),
		alertAtPercent: 80,
	},
	{
		id: "lim-market",
		name: "Supermercado",
		amountCents: 40000,
		period: "weekly",
		category: category("cat-market"),
		alertAtPercent: 80,
	},
	{
		id: "lim-transport",
		name: "Transporte",
		amountCents: 15000,
		period: "weekly",
		category: category("cat-transport"),
		alertAtPercent: 80,
	},
	{
		id: "lim-subscriptions",
		name: "Assinaturas",
		amountCents: 80000,
		period: "monthly",
		category: category("cat-subscriptions"),
		alertAtPercent: 80,
	},
	{
		id: "lim-all",
		name: "Gastos do mês",
		amountCents: 700000,
		period: "monthly",
		category: null,
		alertAtPercent: 90,
	},
];
