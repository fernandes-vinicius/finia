import { describe, expect, it } from "vitest";
import type { Category } from "~/features/categories/types/category-types";
import { breakdownByCategory } from "~/features/transactions/utils/category-breakdown";
import {
	makeTransaction,
	salary,
} from "~/features/transactions/utils/transaction-fixtures";

const cat = (id: string): Category => ({
	id,
	name: id,
	kind: "expense",
	icon: "receipt",
	color: "chart-3",
});

describe("breakdownByCategory", () => {
	it("agrupa as despesas por categoria, da maior para a menor", () => {
		const result = breakdownByCategory([
			makeTransaction({ category: cat("a"), amountCents: 3000 }),
			makeTransaction({ category: cat("b"), amountCents: 6000 }),
			makeTransaction({ category: cat("a"), amountCents: 1000 }),
			makeTransaction({ type: "income", category: salary, amountCents: 99999 }),
			makeTransaction({ category: cat("c"), amountCents: 500, ignored: true }),
		]);
		expect(result.totalCents).toBe(10000);
		expect(
			result.slices.map((s) => [s.category?.id, s.cents, s.percent]),
		).toEqual([
			["b", 6000, 60],
			["a", 4000, 40],
		]);
	});

	it("junta o excedente em 'Outros' e fecha 100%", () => {
		const result = breakdownByCategory(
			["a", "b", "c", "d"].map((id) =>
				makeTransaction({ category: cat(id), amountCents: 1000 }),
			),
			2,
		);
		expect(result.slices).toHaveLength(3);
		expect(result.slices[2]).toMatchObject({ category: null, cents: 2000 });
		expect(result.slices.reduce((sum, s) => sum + s.percent, 0)).toBe(100);
	});

	it("lista vazia não divide por zero", () => {
		expect(breakdownByCategory([])).toEqual({ totalCents: 0, slices: [] });
	});
});
