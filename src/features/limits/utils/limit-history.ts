import type {
	LimitProgress,
	LimitStatus,
	SpendingLimit,
} from "~/features/limits/types/limit-types";
import {
	computeLimitProgress,
	limitRange,
} from "~/features/limits/utils/limit-progress";
import type { Transaction } from "~/features/transactions/types/transaction-types";
import { addDays, type DateKey, type WeekStart } from "~/shared/lib/dates";

/**
 * Progresso dos `count` períodos anteriores ao atual (semanas ou meses),
 * do mais antigo ao mais recente. Usa o fim do período anterior como "hoje".
 */
export function computeLimitHistory(
	limit: SpendingLimit,
	transactions: Transaction[],
	today: DateKey,
	count = 6,
	weekStartsOn: WeekStart = 1,
): LimitProgress[] {
	const history: LimitProgress[] = [];
	let reference = addDays(limitRange(limit, today, weekStartsOn).start, -1);
	for (let index = 0; index < count; index++) {
		const progress = computeLimitProgress(
			limit,
			transactions,
			reference,
			weekStartsOn,
		);
		history.unshift({ ...progress, daysLeft: 0 });
		reference = addDays(progress.range.start, -1);
	}
	return history;
}

export type LimitsSummary = Record<LimitStatus, number> & {
	total: number;
	/** Soma do que ainda sobra nos limites que não estouraram. */
	remainingCents: number;
};

export function summarizeLimits(progress: LimitProgress[]): LimitsSummary {
	const summary: LimitsSummary = {
		total: progress.length,
		ok: 0,
		warning: 0,
		exceeded: 0,
		remainingCents: 0,
	};
	for (const item of progress) {
		summary[item.status] += 1;
		if (item.remainingCents > 0) summary.remainingCents += item.remainingCents;
	}
	return summary;
}
