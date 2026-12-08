import { describe, expect, it } from "vitest";
import { parseAdjustBalanceForm } from "~/features/accounts/schemas/adjust-balance-schema";

describe("parseAdjustBalanceForm", () => {
	it("lê o saldo real, inclusive zero e negativo", () => {
		expect(parseAdjustBalanceForm({ balance: "3.200,00" })).toEqual({
			success: true,
			data: { targetCents: 320000 },
		});
		expect(parseAdjustBalanceForm({ balance: "0,00" })).toEqual({
			success: true,
			data: { targetCents: 0 },
		});
		expect(parseAdjustBalanceForm({ balance: "-12,30" })).toEqual({
			success: true,
			data: { targetCents: -1230 },
		});
	});

	it("campo vazio é saldo zero (a máscara esconde o zero)", () => {
		expect(parseAdjustBalanceForm({ balance: "" })).toEqual({
			success: true,
			data: { targetCents: 0 },
		});
	});

	it("recusa texto que não é valor", () => {
		const result = parseAdjustBalanceForm({ balance: "abc" });
		expect(result.success).toBe(false);
		if (!result.success) expect(result.errors.balance).toBeTruthy();
	});
});
