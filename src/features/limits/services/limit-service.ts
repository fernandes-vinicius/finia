import "server-only";
import type {
	LimitPeriod,
	LimitProgress,
	SpendingLimit,
} from "~/features/limits/types/limit-types";
import {
	computeLimitHistory,
	type LimitsSummary,
	summarizeLimits,
} from "~/features/limits/utils/limit-history";
import { computeLimitProgress } from "~/features/limits/utils/limit-progress";
import { toCategory } from "~/features/transactions/services/transaction-mapper";
import {
	listUserTransactions,
	projectionHorizon,
} from "~/features/transactions/services/transaction-queries";
import type { DateKey, WeekStart } from "~/shared/lib/dates";
import { toMonthKey } from "~/shared/lib/dates";
import { prisma } from "~/shared/lib/prisma";

export type LimitOverview = {
	progress: LimitProgress;
	history: LimitProgress[];
};

type Scope = { userId: string; today: DateKey; weekStartsOn: WeekStart };

export async function listLimits(userId: string): Promise<SpendingLimit[]> {
	const rows = await prisma.spendingLimit.findMany({
		where: { userId },
		include: { category: true },
		orderBy: { createdAt: "asc" },
	});
	return rows.map((row) => ({
		id: row.id,
		name: row.name,
		amountCents: row.amountCents,
		period: row.period as LimitPeriod,
		category: row.category ? toCategory(row.category) : null,
		alertAtPercent: row.alertAtPercent,
	}));
}

/** Progresso atual de cada limite (card do Dashboard). */
export async function listLimitProgress({
	userId,
	today,
	weekStartsOn,
}: Scope): Promise<LimitProgress[]> {
	const [limits, transactions] = await Promise.all([
		listLimits(userId),
		listUserTransactions(userId, projectionHorizon(toMonthKey(today), today)),
	]);
	return limits.map((limit) =>
		computeLimitProgress(limit, transactions, today, weekStartsOn),
	);
}

/** Tela de Limites: progresso, histórico e resumo, filtrando por período. */
export async function getLimitsOverview(
	{ userId, today, weekStartsOn }: Scope,
	period: LimitPeriod | null,
): Promise<{ items: LimitOverview[]; summary: LimitsSummary }> {
	const [limits, transactions] = await Promise.all([
		listLimits(userId),
		listUserTransactions(userId, projectionHorizon(toMonthKey(today), today)),
	]);
	const items = limits
		.filter((limit) => !period || limit.period === period)
		.map((limit) => ({
			progress: computeLimitProgress(limit, transactions, today, weekStartsOn),
			history: computeLimitHistory(limit, transactions, today, 6, weekStartsOn),
		}));
	return {
		items,
		summary: summarizeLimits(items.map((item) => item.progress)),
	};
}
