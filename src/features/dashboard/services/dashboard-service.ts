import "server-only";
import { listAccounts } from "~/features/accounts/services/account-service";
import type { AccountBalance } from "~/features/accounts/types/account-balance-types";
import {
	listUserTransactions,
	projectionHorizon,
} from "~/features/transactions/services/transaction-queries";
import type {
	Transaction,
	TransactionSummary,
} from "~/features/transactions/types/transaction-types";
import {
	breakdownByCategory,
	type CategoryBreakdown,
} from "~/features/transactions/utils/category-breakdown";
import {
	buildMonthlySeries,
	type MonthPoint,
} from "~/features/transactions/utils/monthly-series";
import { sortByDateDesc } from "~/features/transactions/utils/transaction-filters";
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
	isDateInRange,
	type MonthKey,
	monthRange,
	shiftMonth,
	type WeekStart,
} from "~/shared/lib/dates";

export type DashboardOverview = {
	currentBalanceCents: number;
	summary: TransactionSummary;
	previousSummary: TransactionSummary;
	week: WeekDay[];
	monthly: MonthPoint[];
	expenseBreakdown: CategoryBreakdown;
	incomeBreakdown: CategoryBreakdown;
	accounts: AccountBalance[];
	recent: Transaction[];
};

const RECENT_COUNT = 5;

export async function getDashboardOverview({
	userId,
	weekStartsOn,
	month,
	today,
}: {
	userId: string;
	weekStartsOn: WeekStart;
	month: MonthKey;
	today: DateKey;
}): Promise<DashboardOverview> {
	const [all, accounts] = await Promise.all([
		listUserTransactions(userId, projectionHorizon(month, today)),
		listAccounts(userId),
	]);
	const inMonth = (target: MonthKey) =>
		all.filter((t) => isDateInRange(t.date, monthRange(target)));
	const current = inMonth(month);
	const balances = accounts.map((account) => ({
		account,
		balanceCents: computeAccountBalance(account, all, today),
	}));
	return {
		currentBalanceCents: balances.reduce(
			(sum, item) => sum + item.balanceCents,
			0,
		),
		summary: summarizeTransactions(current),
		previousSummary: summarizeTransactions(inMonth(shiftMonth(month, -1))),
		week: buildWeekSeries(all, today, weekStartsOn),
		monthly: buildMonthlySeries(all, month, 6),
		expenseBreakdown: breakdownByCategory(current, 5, "expense"),
		incomeBreakdown: breakdownByCategory(current, 4, "income"),
		accounts: balances,
		recent: sortByDateDesc(all.filter((t) => t.date <= today)).slice(
			0,
			RECENT_COUNT,
		),
	};
}
