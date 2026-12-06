import { describe, expect, it } from "vitest";
import type { SpendingLimit } from "~/features/limits/types/limit-types";
import {
	computeLimitHistory,
	summarizeLimits,
} from "~/features/limits/utils/limit-history";
import { computeLimitProgress } from "~/features/limits/utils/limit-progress";
import {
	food,
	makeTransaction,
} from "~/features/transactions/utils/transaction-fixtures";

const weekly: SpendingLimit = {
	id: "lim-food",
	name: "Restaurante",
	amountCents: 10000,
	period: "weekly",
	category: food,
	alertAtPercent: 80,
};

const today = "2026-12-09"; // quarta; semana atual 07–13

describe("computeLimitHistory", () => {
	it("devolve os N períodos anteriores ao atual, do mais antigo ao mais recente", () => {
		const history = computeLimitHistory(
			weekly,
			[
				makeTransaction({ date: "2026-11-30", amountCents: 12000 }), // semana 30/11–06/12
				makeTransaction({ date: "2026-11-25", amountCents: 4000 }), // semana 23–29/11
				makeTransaction({ date: "2026-12-08", amountCents: 9999 }), // semana atual: fora
			],
			today,
			3,
		);
		expect(history.map((h) => [h.range.start, h.spentCents, h.status])).toEqual(
			[
				["2026-11-16", 0, "ok"],
				["2026-11-23", 4000, "ok"],
				["2026-11-30", 12000, "exceeded"],
			],
		);
	});

	it("limite mensal anda de mês em mês", () => {
		const monthly: SpendingLimit = { ...weekly, period: "monthly" };
		const history = computeLimitHistory(monthly, [], today, 2);
		expect(history.map((h) => h.range)).toEqual([
			{ start: "2026-10-01", end: "2026-10-31" },
			{ start: "2026-11-01", end: "2026-11-30" },
		]);
	});
});

describe("summarizeLimits", () => {
	it("conta situações e soma quanto sobra nos limites ainda dentro do valor", () => {
		const progress = [
			computeLimitProgress(
				weekly,
				[makeTransaction({ date: today, amountCents: 3000 })],
				today,
			),
			computeLimitProgress(
				weekly,
				[makeTransaction({ date: today, amountCents: 9000 })],
				today,
			),
			computeLimitProgress(
				weekly,
				[makeTransaction({ date: today, amountCents: 15000 })],
				today,
			),
		];
		expect(summarizeLimits(progress)).toEqual({
			total: 3,
			ok: 1,
			warning: 1,
			exceeded: 1,
			remainingCents: 7000 + 1000,
		});
	});
});
