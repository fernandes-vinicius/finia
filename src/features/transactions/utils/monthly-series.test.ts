import { describe, expect, it } from "vitest";
import { buildMonthlySeries } from "~/features/transactions/utils/monthly-series";
import {
	makeTransaction,
	salary,
} from "~/features/transactions/utils/transaction-fixtures";

describe("buildMonthlySeries", () => {
	it("gera os últimos N meses até o mês informado, do mais antigo ao mais novo", () => {
		const series = buildMonthlySeries([], "2027-02", 4);
		expect(series.map((m) => [m.month, m.label])).toEqual([
			["2026-11", "Nov"],
			["2026-12", "Dez"],
			["2027-01", "Jan"],
			["2027-02", "Fev"],
		]);
	});

	it("soma receitas e despesas por mês e calcula o balanço", () => {
		const series = buildMonthlySeries(
			[
				makeTransaction({
					date: "2026-12-05",
					type: "income",
					amountCents: 500000,
					category: salary,
				}),
				makeTransaction({ date: "2026-12-20", amountCents: 120000 }),
				makeTransaction({
					date: "2026-12-21",
					amountCents: 999,
					ignored: true,
				}),
				makeTransaction({ date: "2026-11-02", amountCents: 30000 }),
				makeTransaction({ date: "2026-08-02", amountCents: 77777 }),
			],
			"2026-12",
			2,
		);
		expect(series).toEqual([
			{
				month: "2026-11",
				label: "Nov",
				incomeCents: 0,
				expenseCents: 30000,
				balanceCents: -30000,
			},
			{
				month: "2026-12",
				label: "Dez",
				incomeCents: 500000,
				expenseCents: 120000,
				balanceCents: 380000,
			},
		]);
	});
});
