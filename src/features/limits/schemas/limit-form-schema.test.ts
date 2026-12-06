import { describe, expect, it } from "vitest";
import { parseLimitForm } from "~/features/limits/schemas/limit-form-schema";

const base = {
	name: "Restaurante",
	amount: "100,00",
	period: "weekly",
	categoryId: "cat-food",
	alertAtPercent: "80",
};

describe("parseLimitForm", () => {
	it("converte valor para centavos e o alerta para número", () => {
		const result = parseLimitForm(base);
		expect(result).toEqual({
			success: true,
			data: {
				name: "Restaurante",
				amountCents: 10000,
				period: "weekly",
				categoryId: "cat-food",
				alertAtPercent: 80,
			},
		});
	});

	it("'todas' vira limite sem categoria", () => {
		const result = parseLimitForm({ ...base, categoryId: "all" });
		expect(result.success && result.data.categoryId).toBeNull();
	});

	it("mostra todos os erros de uma vez", () => {
		const result = parseLimitForm({
			...base,
			name: " ",
			amount: "0",
			alertAtPercent: "150",
		});
		expect(result.success).toBe(false);
		if (result.success) return;
		expect(Object.keys(result.errors).sort()).toEqual([
			"alertAtPercent",
			"amount",
			"name",
		]);
	});
});
