import type { Transaction } from "~/features/transactions/types/transaction-types";
import {
	addDays,
	type DateKey,
	formatWeekdayShort,
	type WeekStart,
	weekRange,
} from "~/shared/lib/dates";

export type WeekDay = {
	date: DateKey;
	label: string;
	isToday: boolean;
	incomeCents: number;
	expenseCents: number;
	/** Transferências: dinheiro movido para guardar. */
	savedCents: number;
};

/** Movimento por dia da semana atual (gráfico de barras). */
export function buildWeekSeries(
	transactions: Transaction[],
	today: DateKey,
	weekStartsOn: WeekStart = 1,
): WeekDay[] {
	const { start } = weekRange(today, weekStartsOn);
	const days: WeekDay[] = Array.from({ length: 7 }, (_, index) => {
		const date = addDays(start, index);
		return {
			date,
			label: formatWeekdayShort(date),
			isToday: date === today,
			incomeCents: 0,
			expenseCents: 0,
			savedCents: 0,
		};
	});
	const byDate = new Map(days.map((day) => [day.date, day]));
	for (const transaction of transactions) {
		const day = byDate.get(transaction.date);
		if (!day || transaction.ignored) continue;
		if (transaction.type === "income")
			day.incomeCents += transaction.amountCents;
		if (transaction.type === "expense")
			day.expenseCents += transaction.amountCents;
		if (transaction.type === "transfer")
			day.savedCents += transaction.amountCents;
	}
	return days;
}
