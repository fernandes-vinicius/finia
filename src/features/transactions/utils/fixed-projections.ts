import type { Transaction } from "~/features/transactions/types/transaction-types";
import { fixedDateForMonth } from "~/features/transactions/utils/fixed-rule";
import { type MonthKey, shiftMonth, toMonthKey } from "~/shared/lib/dates";

/**
 * Meses futuros das transações fixas, até `untilMonth` (inclusive). Cada mês
 * vira uma transação calculada e pendente, no mesmo dia da original (limitado
 * ao fim do mês). Meses já gravados (`fixedOriginId`) e o fim da fixa são respeitados.
 */
export function projectFixedTransactions(
	transactions: Transaction[],
	untilMonth: MonthKey,
): Transaction[] {
	const recorded = new Set(
		transactions
			.filter((t) => t.fixedOriginId)
			.map((t) => `${t.fixedOriginId}:${toMonthKey(t.date)}`),
	);
	const projections: Transaction[] = [];
	for (const base of transactions) {
		if (!base.fixed || base.fixedOriginId || base.projection) continue;
		const baseMonth = toMonthKey(base.date);
		for (let step = 1; shiftMonth(baseMonth, step) <= untilMonth; step++) {
			const month = shiftMonth(baseMonth, step);
			const date = fixedDateForMonth(base.date, base.fixedRule, month);
			if (base.fixedUntil && date > base.fixedUntil) break;
			if (recorded.has(`${base.id}:${month}`)) continue;
			projections.push({
				...base,
				id: `fixed:${base.id}:${month}`,
				date,
				paid: false,
				updatedAt: null,
				installment: null,
				projection: { originId: base.id },
			});
		}
	}
	return projections;
}
