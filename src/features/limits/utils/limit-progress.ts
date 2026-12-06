import type {
	LimitProgress,
	LimitStatus,
	SpendingLimit,
} from "~/features/limits/types/limit-types";
import type { Transaction } from "~/features/transactions/types/transaction-types";
import {
	type DateKey,
	type DateRange,
	daysBetween,
	isDateInRange,
	monthRange,
	toMonthKey,
	type WeekStart,
	weekRange,
} from "~/shared/lib/dates";

export function limitRange(
	limit: SpendingLimit,
	today: DateKey,
	weekStartsOn: WeekStart = 1,
): DateRange {
	return limit.period === "weekly"
		? weekRange(today, weekStartsOn)
		: monthRange(toMonthKey(today));
}

function statusFor(percent: number, alertAt: number): LimitStatus {
	if (percent > 100) return "exceeded";
	if (percent >= alertAt) return "warning";
	return "ok";
}

/**
 * Progresso do limite no período atual. Conta despesas (pagas ou não) da
 * categoria, ignorando as marcadas como "ignorar". Nada fica armazenado:
 * é sempre recalculado a partir das transações.
 */
export function computeLimitProgress(
	limit: SpendingLimit,
	transactions: Transaction[],
	today: DateKey,
	weekStartsOn: WeekStart = 1,
): LimitProgress {
	const range = limitRange(limit, today, weekStartsOn);
	let spentCents = 0;
	for (const transaction of transactions) {
		if (transaction.type !== "expense" || transaction.ignored) continue;
		if (!isDateInRange(transaction.date, range)) continue;
		if (limit.category && transaction.category?.id !== limit.category.id)
			continue;
		spentCents += transaction.amountCents;
	}
	const percent = Math.round((spentCents / limit.amountCents) * 100);
	return {
		limit,
		range,
		spentCents,
		remainingCents: limit.amountCents - spentCents,
		percent,
		status: statusFor(percent, limit.alertAtPercent),
		daysLeft: daysBetween(today, range.end),
	};
}
