import type { Transaction } from "~/features/transactions/types/transaction-types";
import { summarizeTransactions } from "~/features/transactions/utils/transaction-summary";
import {
	formatMonthShort,
	type MonthKey,
	shiftMonth,
	toMonthKey,
} from "~/shared/lib/dates";

export type MonthPoint = {
	month: MonthKey;
	/** "Jan", "Fev"… */
	label: string;
	incomeCents: number;
	expenseCents: number;
	balanceCents: number;
};

/** Receitas, despesas e balanço dos últimos `count` meses até `endMonth` (inclusive). */
export function buildMonthlySeries(
	transactions: Transaction[],
	endMonth: MonthKey,
	count = 6,
): MonthPoint[] {
	const byMonth = new Map<MonthKey, Transaction[]>();
	for (const transaction of transactions) {
		const month = toMonthKey(transaction.date);
		const list = byMonth.get(month) ?? [];
		list.push(transaction);
		byMonth.set(month, list);
	}
	return Array.from({ length: count }, (_, index) => {
		const month = shiftMonth(endMonth, index - count + 1);
		const short = formatMonthShort(month);
		const summary = summarizeTransactions(byMonth.get(month) ?? []);
		return {
			month,
			label: short.charAt(0).toUpperCase() + short.slice(1),
			...summary,
		};
	});
}
