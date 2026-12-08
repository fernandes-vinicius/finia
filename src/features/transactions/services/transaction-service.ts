import "server-only";
import { listAccounts } from "~/features/accounts/services/account-service";
import type { AccountBalance } from "~/features/accounts/types/account-balance-types";
import {
	listUserTransactions,
	projectionHorizon,
} from "~/features/transactions/services/transaction-queries";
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
	computeAccountBalance,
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
	type WeekStart,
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
	/** Saldo de hoje de cada conta (para o "Ajustar saldo"). */
	accountBalances: AccountBalance[];
	week: WeekDay[];
};

type OverviewInput = {
	userId: string;
	weekStartsOn: WeekStart;
	month: MonthKey;
	filters: TransactionFilters;
	page: number;
	today: DateKey;
};

export async function getTransactionsOverview({
	userId,
	weekStartsOn,
	month,
	filters,
	page,
	today,
}: OverviewInput): Promise<TransactionsOverview> {
	const [all, accounts] = await Promise.all([
		listUserTransactions(userId, projectionHorizon(month, today)),
		listAccounts(userId),
	]);
	const filtered = sortByDateDesc(
		filterTransactions(all, filters, monthRange(month)),
	);
	const previous = filterTransactions(
		all,
		filters,
		monthRange(shiftMonth(month, -1)),
	);
	const accountBalances = accounts.map((account) => ({
		account,
		balanceCents: computeAccountBalance(account, all, today),
	}));
	return {
		page: paginate(filtered, page, TRANSACTIONS_PER_PAGE),
		summary: summarizeTransactions(filtered),
		previousSummary: summarizeTransactions(previous),
		currentBalanceCents: accountBalances.reduce(
			(sum, item) => sum + item.balanceCents,
			0,
		),
		accountBalances,
		week: buildWeekSeries(all, today, weekStartsOn),
	};
}
