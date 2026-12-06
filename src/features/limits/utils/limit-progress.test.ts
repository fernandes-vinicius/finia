import { describe, expect, it } from "vitest";
import type { SpendingLimit } from "~/features/limits/types/limit-types";
import { computeLimitProgress } from "~/features/limits/utils/limit-progress";
import {
	food,
	makeTransaction,
	salary,
} from "~/features/transactions/utils/transaction-fixtures";

const weekly: SpendingLimit = {
	id: "lim-food",
	name: "Restaurante",
	amountCents: 10000,
	period: "weekly",
	category: food,
	alertAtPercent: 80,
};

const today = "2026-12-09"; // quarta; semana 07–13

describe("computeLimitProgress", () => {
	it("soma só despesas da categoria dentro da semana atual", () => {
		const progress = computeLimitProgress(
			weekly,
			[
				makeTransaction({ date: "2026-12-07", amountCents: 3000 }),
				makeTransaction({ date: "2026-12-09", amountCents: 2000, paid: false }),
				makeTransaction({ date: "2026-12-06", amountCents: 9999 }),
				makeTransaction({
					date: "2026-12-08",
					amountCents: 1000,
					ignored: true,
				}),
				makeTransaction({
					date: "2026-12-08",
					type: "income",
					amountCents: 5000,
					category: salary,
				}),
			],
			today,
		);
		expect(progress).toMatchObject({
			spentCents: 5000,
			remainingCents: 5000,
			percent: 50,
			status: "ok",
			range: { start: "2026-12-07", end: "2026-12-13" },
			daysLeft: 4,
		});
	});

	it("avisa ao chegar no percentual de alerta e ao passar do limite", () => {
		const near = computeLimitProgress(
			weekly,
			[makeTransaction({ date: today, amountCents: 8000 })],
			today,
		);
		expect(near.status).toBe("warning");
		const over = computeLimitProgress(
			weekly,
			[makeTransaction({ date: today, amountCents: 11200 })],
			today,
		);
		expect(over).toMatchObject({
			status: "exceeded",
			percent: 112,
			remainingCents: -1200,
		});
	});

	it("limite mensal sem categoria considera todas as despesas do mês", () => {
		const monthly: SpendingLimit = {
			...weekly,
			period: "monthly",
			category: null,
			amountCents: 100000,
		};
		const progress = computeLimitProgress(
			monthly,
			[
				makeTransaction({ date: "2026-12-01", amountCents: 20000 }),
				makeTransaction({ date: "2026-12-31", amountCents: 30000 }),
				makeTransaction({ date: "2026-11-30", amountCents: 50000 }),
			],
			today,
		);
		expect(progress).toMatchObject({
			spentCents: 50000,
			percent: 50,
			daysLeft: 22,
		});
	});
});
