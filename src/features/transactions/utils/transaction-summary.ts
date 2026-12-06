import type { Account } from "~/features/accounts/types/account-types";
import type {
	Transaction,
	TransactionDayGroup,
	TransactionSummary,
} from "~/features/transactions/types/transaction-types";
import type { DateKey } from "~/shared/lib/dates";

/** Efeito da transação no balanço (receita +, despesa −, transferência 0). */
function signedAmount(transaction: Transaction): number {
	if (transaction.ignored) return 0;
	if (transaction.type === "income") return transaction.amountCents;
	if (transaction.type === "expense") return -transaction.amountCents;
	return 0;
}

export function summarizeTransactions(
	transactions: Transaction[],
): TransactionSummary {
	let incomeCents = 0;
	let expenseCents = 0;
	for (const transaction of transactions) {
		if (transaction.ignored) continue;
		if (transaction.type === "income") incomeCents += transaction.amountCents;
		if (transaction.type === "expense") expenseCents += transaction.amountCents;
	}
	return {
		incomeCents,
		expenseCents,
		balanceCents: incomeCents - expenseCents,
	};
}

/** Saldo atual da conta: inicial + tudo que foi pago até hoje. */
export function computeAccountBalance(
	account: Account,
	transactions: Transaction[],
	today: DateKey,
): number {
	let balance = account.initialBalanceCents;
	for (const transaction of transactions) {
		if (!transaction.paid || transaction.ignored || transaction.date > today) {
			continue;
		}
		if (transaction.type === "transfer") {
			if (transaction.account.id === account.id) {
				balance -= transaction.amountCents;
			}
			if (transaction.toAccount?.id === account.id) {
				balance += transaction.amountCents;
			}
		} else if (transaction.account.id === account.id) {
			balance += signedAmount(transaction);
		}
	}
	return balance;
}

export function computeTotalBalance(
	accounts: Account[],
	transactions: Transaction[],
	today: DateKey,
): number {
	return accounts.reduce(
		(total, account) =>
			total + computeAccountBalance(account, transactions, today),
		0,
	);
}

export function groupByDate(
	transactions: Transaction[],
): TransactionDayGroup[] {
	const groups = new Map<DateKey, Transaction[]>();
	for (const transaction of transactions) {
		const group = groups.get(transaction.date) ?? [];
		group.push(transaction);
		groups.set(transaction.date, group);
	}
	return [...groups.entries()]
		.sort(([a], [b]) => b.localeCompare(a))
		.map(([date, items]) => ({
			date,
			transactions: items,
			balanceCents: items.reduce((sum, item) => sum + signedAmount(item), 0),
		}));
}
