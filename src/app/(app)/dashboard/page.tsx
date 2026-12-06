import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountsCard } from "~/features/accounts";
import { getCurrentUser } from "~/features/auth/services/session-service";
import {
	CategoryDonutCard,
	DashboardSkeleton,
	MonthlyBalanceCard,
	RecentTransactionsCard,
} from "~/features/dashboard";
import { loadDashboardSearchParams } from "~/features/dashboard/search-params";
import { getDashboardOverview } from "~/features/dashboard/services/dashboard-service";
import { LimitsCard } from "~/features/limits";
import { listLimitProgress } from "~/features/limits/services/limit-service";
import {
	BalanceHero,
	BalanceOverviewCard,
	MonthKpis,
	NewTransactionMenu,
} from "~/features/transactions";
import { MonthSwitcher } from "~/shared/components/month-switcher";
import { PageHeader } from "~/shared/components/page-header";
import {
	formatMonthName,
	formatMonthShort,
	isMonthKey,
	shiftMonth,
	toMonthKey,
} from "~/shared/lib/dates";
import { getRequestToday } from "~/shared/lib/request-today";

export const metadata: Metadata = {
	title: "Dashboard",
	description: "Saldo, receitas, despesas, limites e contas em um olhar.",
};

export default function DashboardPage({
	searchParams,
}: PageProps<"/dashboard">) {
	return (
		<main className="container-app flex flex-col gap-4 py-2 md:py-6">
			<Suspense fallback={<DashboardSkeleton />}>
				<DashboardContent searchParams={searchParams} />
			</Suspense>
		</main>
	);
}

async function DashboardContent({
	searchParams,
}: Pick<PageProps<"/dashboard">, "searchParams">) {
	const params = await loadDashboardSearchParams(searchParams);
	const today = await getRequestToday();
	const month = isMonthKey(params.mes) ? params.mes : toMonthKey(today);
	const previousMonth = shiftMonth(month, -1);
	const monthName = formatMonthName(month);

	const [user, overview, limits] = await Promise.all([
		getCurrentUser(),
		getDashboardOverview({ month, today }),
		listLimitProgress(today),
	]);

	return (
		<>
			<PageHeader
				title="Visão geral"
				description={`Olá, ${user.name.split(" ")[0]}! Seu dinheiro em ${monthName}, num olhar.`}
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
				/>
			</div>
			<section
				aria-label="Resumo"
				className="hidden grid-cols-1 gap-4 md:grid lg:grid-cols-3"
			>
				<div className="lg:col-span-2">
					<BalanceOverviewCard
						currentBalanceCents={overview.currentBalanceCents}
						week={overview.week}
					/>
				</div>
				<MonthKpis
					summary={overview.summary}
					previousSummary={overview.previousSummary}
					previousMonthName={formatMonthName(previousMonth)}
				/>
			</section>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
				<div className="lg:col-span-2">
					<MonthlyBalanceCard monthly={overview.monthly} />
				</div>
				<LimitsCard limits={limits} />
			</div>

			<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
				<CategoryDonutCard
					title="Despesas por categoria"
					description={`Para onde foi o dinheiro em ${monthName}`}
					kind="expense"
					breakdown={overview.expenseBreakdown}
				/>
				<CategoryDonutCard
					title="Receitas por categoria"
					description={`De onde veio o dinheiro em ${monthName}`}
					kind="income"
					breakdown={overview.incomeBreakdown}
				/>
				<div className="md:col-span-2 lg:col-span-1">
					<AccountsCard balances={overview.accounts} />
				</div>
			</div>

			<RecentTransactionsCard transactions={overview.recent} />
		</>
	);
}
