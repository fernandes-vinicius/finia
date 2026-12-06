import type {
	Category,
	CategoryKind,
} from "~/features/categories/types/category-types";
import type { Transaction } from "~/features/transactions/types/transaction-types";

export type CategorySlice = {
	/** null = "Outros" (soma das categorias menores). */
	category: Category | null;
	cents: number;
	percent: number;
};

export type CategoryBreakdown = {
	totalCents: number;
	slices: CategorySlice[];
};

/** Distribuição por categoria; as menores viram "Outros". Percentuais fecham 100. */
export function breakdownByCategory(
	transactions: Transaction[],
	maxSlices = 5,
	kind: CategoryKind = "expense",
): CategoryBreakdown {
	const totals = new Map<string, { category: Category; cents: number }>();
	for (const transaction of transactions) {
		if (
			transaction.type !== kind ||
			transaction.ignored ||
			!transaction.category
		)
			continue;
		const entry = totals.get(transaction.category.id) ?? {
			category: transaction.category,
			cents: 0,
		};
		entry.cents += transaction.amountCents;
		totals.set(transaction.category.id, entry);
	}
	const sorted = [...totals.values()].sort((a, b) => b.cents - a.cents);
	const totalCents = sorted.reduce((sum, entry) => sum + entry.cents, 0);
	if (totalCents === 0) return { totalCents: 0, slices: [] };

	const top: { category: Category | null; cents: number }[] = sorted.slice(
		0,
		maxSlices,
	);
	const rest = sorted
		.slice(maxSlices)
		.reduce((sum, entry) => sum + entry.cents, 0);
	if (rest > 0) top.push({ category: null, cents: rest });

	const slices = top.map((entry) => ({
		...entry,
		percent: Math.round((entry.cents / totalCents) * 100),
	}));
	// Ajusta o arredondamento na maior fatia para somar exatamente 100.
	const diff = 100 - slices.reduce((sum, slice) => sum + slice.percent, 0);
	slices[0].percent += diff;
	return { totalCents, slices };
}
