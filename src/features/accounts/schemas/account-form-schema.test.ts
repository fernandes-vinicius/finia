import { describe, expect, it } from "vitest";
import { parseAccountForm } from "~/features/accounts/schemas/account-form-schema";

describe("parseAccountForm", () => {
	it("converte o saldo inicial (pode ser zero ou negativo)", () => {
		expect(
			parseAccountForm({
				name: "Nubank",
				type: "checking",
				initialBalance: "1.500,00",
			}),
		).toEqual({
			success: true,
			data: { name: "Nubank", type: "checking", initialBalanceCents: 150000 },
		});
		const zero = parseAccountForm({
			name: "Carteira",
			type: "wallet",
			initialBalance: "",
		});
		expect(zero.success && zero.data.initialBalanceCents).toBe(0);
		const negative = parseAccountForm({
			name: "Cheque especial",
			type: "checking",
			initialBalance: "-200,50",
		});
		expect(negative.success && negative.data.initialBalanceCents).toBe(-20050);
	});

	it("mostra todos os erros de uma vez", () => {
		const result = parseAccountForm({
			name: "",
			type: "checking",
			initialBalance: "abc",
		});
		expect(result.success).toBe(false);
		if (result.success) return;
		expect(Object.keys(result.errors).sort()).toEqual([
			"initialBalance",
			"name",
		]);
	});
});
