import { describe, expect, it } from "vitest";
import {
	bank,
	makeTransaction,
	salary,
	wallet,
} from "~/features/transactions/utils/transaction-fixtures";
import { buildWeekSeries } from "~/features/transactions/utils/week-series";

describe("buildWeekSeries", () => {
	const today = "2026-12-09"; // quarta

	it("gera os 7 dias da semana atual, de segunda a domingo", () => {
		const series = buildWeekSeries([], today);
		expect(series.map((day) => day.label)).toEqual([
			"Seg",
			"Ter",
			"Qua",
			"Qui",
			"Sex",
			"Sáb",
			"Dom",
		]);
		expect(series[0].date).toBe("2026-12-07");
		expect(series[2].isToday).toBe(true);
	});

	it("soma receitas, despesas e o que foi guardado (transferências) por dia", () => {
		const series = buildWeekSeries(
			[
				makeTransaction({
					date: today,
					type: "income",
					amountCents: 70000,
					category: salary,
				}),
				makeTransaction({ date: today, amountCents: 46000 }),
				makeTransaction({
					date: today,
					type: "transfer",
					amountCents: 24000,
					toAccount: bank,
					account: wallet,
				}),
				makeTransaction({ date: today, amountCents: 999, ignored: true }),
				makeTransaction({ date: "2026-12-06", amountCents: 5000 }),
			],
			today,
		);
		expect(series[2]).toMatchObject({
			incomeCents: 70000,
			expenseCents: 46000,
			savedCents: 24000,
		});
		expect(series.reduce((sum, day) => sum + day.expenseCents, 0)).toBe(46000);
	});
});
