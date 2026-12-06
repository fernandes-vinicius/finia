import "server-only";
import { listAccounts } from "~/features/accounts/services/account-service";
import { buildTransactionsMock } from "~/features/transactions/data/transactions-mock";
import type {
	Transaction,
	TransactionFilters,
	TransactionSummary,
} from "~/features/transactions/types/transaction-types";
import {
	filterTransactions,
	sortByDateDesc,
} from "~/features/transactions/utils/transaction-filters";
import {
	computeTotalBalance,
	summarizeTransactions,
} from "~/features/transactions/utils/transaction-summary";
import {
	buildWeekSeries,
	type WeekDay,
} from "~/features/transactions/utils/week-series";
import {
	type DateKey,
	type MonthKey,
	monthRange,
	shiftMonth,
} from "~/shared/lib/dates";
import { type Page, paginate } from "~/shared/lib/paginate";

export const TRANSACTIONS_PER_PAGE = 50;

export type TransactionsOverview = {
	page: Page<Transaction>;
	/** Totais do mês com os filtros aplicados. */
	summary: TransactionSummary;
	/** Mesmo recorte no mês anterior, para a variação. */
	previousSummary: TransactionSummary;
	currentBalanceCents: number;
	week: WeekDay[];
};

type OverviewInput = {
	month: MonthKey;
	filters: TransactionFilters;
	page: number;
	today: DateKey;
};

// Protótipo: lê do mock. Na fase de back-end a filtragem vai para a query do Prisma.
export async function getTransactionsOverview({
	month,
	filters,
	page,
	today,
}: OverviewInput): Promise<TransactionsOverview> {
	const all = buildTransactionsMock(today);
	const accounts = await listAccounts();
	const filtered = sortByDateDesc(
		filterTransactions(all, filters, monthRange(month)),
	);
	const previous = filterTransactions(
		all,
		filters,
		monthRange(shiftMonth(month, -1)),
	);
	return {
		page: paginate(filtered, page, TRANSACTIONS_PER_PAGE),
		summary: summarizeTransactions(filtered),
		previousSummary: summarizeTransactions(previous),
		currentBalanceCents: computeTotalBalance(accounts, all, today),
		week: buildWeekSeries(all, today),
	};
}
