import "server-only";
import {
	toTransaction,
	transactionInclude,
} from "~/features/transactions/services/transaction-mapper";
import type { Transaction } from "~/features/transactions/types/transaction-types";
import { projectFixedTransactions } from "~/features/transactions/utils/fixed-projections";
import {
	type DateKey,
	type MonthKey,
	shiftMonth,
	toMonthKey,
} from "~/shared/lib/dates";
import { prisma } from "~/shared/lib/prisma";

/**
 * Até onde projetar as fixas: o mês exibido, e no mínimo o mês seguinte a hoje
 * (a semana atual e os limites podem cruzar a virada do mês).
 */
export function projectionHorizon(month: MonthKey, today: DateKey): MonthKey {
	const minimum = shiftMonth(toMonthKey(today), 1);
	return month > minimum ? month : minimum;
}

/**
 * Transações do usuário + meses futuros das fixas até `untilMonth`. Simples e
 * suficiente para uso pessoal; se o volume crescer, trocar por consultas por período.
 */
export async function listUserTransactions(
	userId: string,
	untilMonth: MonthKey,
): Promise<Transaction[]> {
	const rows = await prisma.transaction.findMany({
		where: { userId },
		include: transactionInclude,
		orderBy: [{ date: "desc" }, { createdAt: "desc" }],
	});
	// Meses gravados de uma fixa herdam a regra da original (o formulário de edição mostra).
	const rules = new Map(
		rows.filter((row) => row.fixed).map((row) => [row.id, row.fixedRule]),
	);
	const transactions = rows.map((row) => {
		const transaction = toTransaction(row);
		return row.fixedOriginId && rules.has(row.fixedOriginId)
			? { ...transaction, fixedRule: rules.get(row.fixedOriginId) ?? null }
			: transaction;
	});
	// Meses pulados ("excluir só esta") contam para a projeção, mas não aparecem.
	const skipped = new Set(
		rows.filter((row) => row.skipped).map((row) => row.id),
	);
	return [
		...transactions.filter((t) => !skipped.has(t.id)),
		...projectFixedTransactions(transactions, untilMonth),
	];
}
