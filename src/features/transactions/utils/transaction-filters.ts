import type {
	Transaction,
	TransactionFilters,
} from "~/features/transactions/types/transaction-types";
import { type DateRange, isDateInRange } from "~/shared/lib/dates";
import { normalizeText } from "~/shared/lib/text";

function matchesSearch(transaction: Transaction, query: string): boolean {
	const haystack = normalizeText(
		[
			transaction.description,
			transaction.category?.name,
			transaction.note,
			...transaction.tags.map((tag) => tag.name),
		]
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

/**
 * Ordena do dia mais recente para o mais antigo. Dentro do dia, pendentes
 * ficam no topo e as pagas no fim, na ordem em que foram pagas (a recém-paga
 * vai por último).
 */
export function sortByDateDesc(transactions: Transaction[]): Transaction[] {
	return [...transactions].sort((a, b) => {
		if (a.date !== b.date) return b.date.localeCompare(a.date);
		if (a.paid !== b.paid) return a.paid ? 1 : -1;
		if (!a.paid) return 0;
		return (a.updatedAt ?? "").localeCompare(b.updatedAt ?? "");
	});
}
