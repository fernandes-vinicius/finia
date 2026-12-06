import type {
	Transaction,
	TransactionFilters,
} from "~/features/transactions/types/transaction-types";
import { type DateRange, isDateInRange } from "~/shared/lib/dates";
import { normalizeText } from "~/shared/lib/text";

function matchesSearch(transaction: Transaction, query: string): boolean {
	const haystack = normalizeText(
		[transaction.description, transaction.category?.name, transaction.note]
			.filter(Boolean)
			.join(" "),
	);
	return haystack.includes(query);
}

export function filterTransactions(
	transactions: Transaction[],
	filters: TransactionFilters,
	range: DateRange,
): Transaction[] {
	const query = normalizeText(filters.q);
	return transactions.filter((transaction) => {
		if (!isDateInRange(transaction.date, range)) return false;
		if (filters.type !== "all" && transaction.type !== filters.type) {
			return false;
		}
		if (filters.status === "paid" && !transaction.paid) return false;
		if (filters.status === "pending" && transaction.paid) return false;
		if (
			filters.categories.length > 0 &&
			!filters.categories.includes(transaction.category?.id ?? "")
		) {
			return false;
		}
		if (
			filters.accounts.length > 0 &&
			!filters.accounts.includes(transaction.account.id) &&
			!filters.accounts.includes(transaction.toAccount?.id ?? "")
		) {
			return false;
		}
		if (query && !matchesSearch(transaction, query)) return false;
		return true;
	});
}

/** Ordena do mais recente para o mais antigo. */
export function sortByDateDesc(transactions: Transaction[]): Transaction[] {
	return [...transactions].sort((a, b) => b.date.localeCompare(a.date));
}
