import "server-only";
import { accountsMock } from "~/features/accounts/data/accounts-mock";
import type { Account } from "~/features/accounts/types/account-types";
import {
	type AccountSummary,
	summarizeAccount,
	summarizeAccounts,
} from "~/features/accounts/utils/account-summary";
import { buildTransactionsMock } from "~/features/transactions/data/transactions-mock";
import type { DateKey, MonthKey } from "~/shared/lib/dates";

// Protótipo: lê do mock. Na fase de back-end consulta o Prisma por userId.
export async function listAccounts(): Promise<Account[]> {
	return accountsMock;
}

export async function getAccountsOverview({
	today,
	month,
}: {
	today: DateKey;
	month: MonthKey;
}): Promise<{
	items: AccountSummary[];
	totals: { currentCents: number; forecastCents: number };
}> {
	const transactions = buildTransactionsMock(today);
	const items = accountsMock.map((account) =>
		summarizeAccount(account, transactions, today, month),
	);
	return { items, totals: summarizeAccounts(items) };
}
