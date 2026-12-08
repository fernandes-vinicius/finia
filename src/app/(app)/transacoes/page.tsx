import type { Metadata } from "next";
import { Suspense } from "react";
import { AdjustBalanceIconButton } from "~/features/accounts";
import { listAccounts } from "~/features/accounts/services/account-service";
import { listCategories } from "~/features/categories/services/category-service";
import { getUserScope } from "~/features/settings/services/user-scope";
import {
	BalanceHero,
	BalanceOverviewCard,
	MonthKpis,
	NewTransactionMenu,
	TransactionHistory,
	TransactionsSkeleton,
} from "~/features/transactions";
import { loadTransactionsSearchParams } from "~/features/transactions/search-params";
import {
	getTransactionsOverview,
	TRANSACTIONS_PER_PAGE,
} from "~/features/transactions/services/transaction-service";
import { MonthSwitcher } from "~/shared/components/month-switcher";
import { PageHeader } from "~/shared/components/page-header";
import {
	formatMonthName,
	formatMonthShort,
	isMonthKey,
	shiftMonth,
	toMonthKey,
} from "~/shared/lib/dates";

export const metadata: Metadata = {
	title: "Transações",
	description: "Receitas, despesas e transferências do mês.",
};

export default function TransactionsPage({
	searchParams,
}: PageProps<"/transacoes">) {
	return (
		<main className="container-app flex flex-col gap-4 py-2 md:py-6">
			<Suspense fallback={<TransactionsSkeleton />}>
				<TransactionsContent searchParams={searchParams} />
			</Suspense>
		</main>
	);
}

async function TransactionsContent({
	searchParams,
}: Pick<PageProps<"/transacoes">, "searchParams">) {
	const params = await loadTransactionsSearchParams(searchParams);
	const { userId, today, weekStartsOn } = await getUserScope();
	const month = isMonthKey(params.mes) ? params.mes : toMonthKey(today);
	const previousMonth = shiftMonth(month, -1);

	const [overview, categories, accounts] = await Promise.all([
		getTransactionsOverview({
			userId,
			weekStartsOn,
			month,
			today,
			page: params.pagina,
			filters: {
				type: params.tipo,
				q: params.busca,
				categories: params.categorias,
				accounts: params.contas,
				status: params.situacao,
			},
		}),
		listCategories(userId),
		listAccounts(userId),
	]);

	return (
		<>
			<PageHeader
				title="Transações"
				actions={
					<>
						<MonthSwitcher month={month} />
						<span className="hidden md:block">
							<NewTransactionMenu variant="inline" />
						</span>
					</>
				}
			/>

			<div className="md:hidden">
				<BalanceHero
					currentBalanceCents={overview.currentBalanceCents}
					summary={overview.summary}
					previousSummary={overview.previousSummary}
					previousMonthShort={formatMonthShort(previousMonth)}
					balanceAction={
						<AdjustBalanceIconButton balances={overview.accountBalances} />
					}
				/>
			</div>
			<section
				aria-label="Visão geral"
				className="hidden grid-cols-1 gap-4 md:grid lg:grid-cols-3"
			>
				<div className="lg:col-span-2">
					<BalanceOverviewCard
						currentBalanceCents={overview.currentBalanceCents}
						week={overview.week}
						balanceAction={
							<AdjustBalanceIconButton balances={overview.accountBalances} />
						}
					/>
				</div>
				<MonthKpis
					summary={overview.summary}
					previousSummary={overview.previousSummary}
					previousMonthName={formatMonthName(previousMonth)}
				/>
			</section>

			<TransactionHistory
				today={today}
				page={overview.page}
				perPage={TRANSACTIONS_PER_PAGE}
				params={params}
				categories={categories}
				accounts={accounts}
			/>
		</>
	);
}
