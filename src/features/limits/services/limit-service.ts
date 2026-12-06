import "server-only";
import { limitsMock } from "~/features/limits/data/limits-mock";
import type {
	LimitPeriod,
	LimitProgress,
} from "~/features/limits/types/limit-types";
import {
	computeLimitHistory,
	type LimitsSummary,
	summarizeLimits,
} from "~/features/limits/utils/limit-history";
import { computeLimitProgress } from "~/features/limits/utils/limit-progress";
import { buildTransactionsMock } from "~/features/transactions/data/transactions-mock";
import type { DateKey } from "~/shared/lib/dates";

export type LimitOverview = {
	progress: LimitProgress;
	history: LimitProgress[];
};

// Protótipo: lê do mock. Na fase de back-end busca limites e transações do período no Prisma.
export async function listLimitProgress(
	today: DateKey,
): Promise<LimitProgress[]> {
	const transactions = buildTransactionsMock(today);
	return limitsMock.map((limit) =>
		computeLimitProgress(limit, transactions, today),
	);
}

export async function getLimitsOverview(
	today: DateKey,
	period: LimitPeriod | null,
): Promise<{ items: LimitOverview[]; summary: LimitsSummary }> {
	const transactions = buildTransactionsMock(today);
	const items = limitsMock
		.filter((limit) => !period || limit.period === period)
		.map((limit) => ({
			progress: computeLimitProgress(limit, transactions, today),
			history: computeLimitHistory(limit, transactions, today, 6),
		}));
	return {
		items,
		summary: summarizeLimits(items.map((item) => item.progress)),
	};
}
