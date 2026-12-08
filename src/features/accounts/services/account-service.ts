import "server-only";
import type { Account } from "~/features/accounts/types/account-types";
import {
	type AccountSummary,
	summarizeAccount,
	summarizeAccounts,
} from "~/features/accounts/utils/account-summary";
import { toAccount } from "~/features/transactions/services/transaction-mapper";
import {
	listUserTransactions,
	projectionHorizon,
} from "~/features/transactions/services/transaction-queries";
import type { DateKey, MonthKey } from "~/shared/lib/dates";
import { prisma } from "~/shared/lib/prisma";

/** Contas ativas (as arquivadas somem das listas, mas o histórico fica). */
export async function listAccounts(userId: string): Promise<Account[]> {
	const rows = await prisma.financialAccount.findMany({
		where: { userId, archivedAt: null },
		orderBy: { createdAt: "asc" },
	});
	return rows.map(toAccount);
}

export async function getAccountsOverview({
	userId,
	today,
	month,
}: {
	userId: string;
	today: DateKey;
	month: MonthKey;
}): Promise<{
	items: AccountSummary[];
	totals: { currentCents: number; forecastCents: number };
}> {
	const [accounts, transactions] = await Promise.all([
		listAccounts(userId),
		listUserTransactions(userId, projectionHorizon(month, today)),
	]);
	const items = accounts.map((account) =>
		summarizeAccount(account, transactions, today, month),
	);
	return { items, totals: summarizeAccounts(items) };
}
