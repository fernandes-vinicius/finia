import type { Account } from "~/features/accounts/types/account-types";
import type { Transaction } from "~/features/transactions/types/transaction-types";
import { computeAccountBalance } from "~/features/transactions/utils/transaction-summary";
import {
	type DateKey,
	isDateInRange,
	type MonthKey,
	monthRange,
} from "~/shared/lib/dates";

export type AccountSummary = {
	account: Account;
	/** Pago até hoje (o que está de fato na conta). */
	currentCents: number;
	/** Saldo no fim do mês escolhido, contando o que ainda está pendente. */
	forecastCents: number;
	monthIncomeCents: number;
	monthExpenseCents: number;
	monthTransfersInCents: number;
	monthTransfersOutCents: number;
};

/** Efeito da transação na conta (entrada +, saída −), ignorando as "ignoradas". */
function effectOn(account: Account, transaction: Transaction): number {
	if (transaction.ignored) return 0;
	if (transaction.type === "transfer") {
		let effect = 0;
		if (transaction.account.id === account.id)
			effect -= transaction.amountCents;
		if (transaction.toAccount?.id === account.id)
			effect += transaction.amountCents;
		return effect;
	}
	if (transaction.account.id !== account.id) return 0;
	return transaction.type === "income"
		? transaction.amountCents
		: -transaction.amountCents;
}

export function summarizeAccount(
	account: Account,
	transactions: Transaction[],
	today: DateKey,
	month: MonthKey,
): AccountSummary {
	const range = monthRange(month);
	const summary: AccountSummary = {
		account,
		currentCents: computeAccountBalance(account, transactions, today),
		forecastCents: account.initialBalanceCents,
		monthIncomeCents: 0,
		monthExpenseCents: 0,
		monthTransfersInCents: 0,
		monthTransfersOutCents: 0,
	};
	for (const transaction of transactions) {
		if (transaction.ignored || transaction.date > range.end) continue;
		summary.forecastCents += effectOn(account, transaction);
		if (!isDateInRange(transaction.date, range)) continue;
		const isOwn = transaction.account.id === account.id;
		if (transaction.type === "income" && isOwn)
			summary.monthIncomeCents += transaction.amountCents;
		if (transaction.type === "expense" && isOwn)
			summary.monthExpenseCents += transaction.amountCents;
		if (transaction.type === "transfer") {
			if (isOwn) summary.monthTransfersOutCents += transaction.amountCents;
			if (transaction.toAccount?.id === account.id)
				summary.monthTransfersInCents += transaction.amountCents;
		}
	}
	return summary;
}

export function summarizeAccounts(list: AccountSummary[]): {
	currentCents: number;
	forecastCents: number;
} {
	return list.reduce(
		(total, item) => ({
			currentCents: total.currentCents + item.currentCents,
			forecastCents: total.forecastCents + item.forecastCents,
		}),
		{ currentCents: 0, forecastCents: 0 },
	);
}
