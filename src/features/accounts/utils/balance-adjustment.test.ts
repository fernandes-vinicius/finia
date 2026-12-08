import { describe, expect, it } from "vitest";
import { balanceAdjustment } from "~/features/accounts/utils/balance-adjustment";

describe("balanceAdjustment", () => {
	it("lança uma despesa quando o saldo real é menor", () => {
		expect(balanceAdjustment(340000, 320000)).toEqual({
			type: "expense",
			amountCents: 20000,
		});
	});

	it("lança uma receita quando o saldo real é maior", () => {
		expect(balanceAdjustment(10000, 15050)).toEqual({
			type: "income",
			amountCents: 5050,
		});
	});

	it("funciona com saldos negativos", () => {
		expect(balanceAdjustment(-5000, 0)).toEqual({
			type: "income",
			amountCents: 5000,
		});
		expect(balanceAdjustment(1000, -2000)).toEqual({
			type: "expense",
			amountCents: 3000,
		});
	});

	it("não lança nada quando o saldo já está certo", () => {
		expect(balanceAdjustment(320000, 320000)).toBeNull();
	});
});
