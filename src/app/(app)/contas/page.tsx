import type { Metadata } from "next";
import { Suspense } from "react";
import {
	AccountCard,
	AccountFormDialog,
	AccountFormProvider,
	AccountsEmpty,
	AccountsOverview,
	AccountsSkeleton,
	NewAccountButton,
} from "~/features/accounts";
import { loadAccountsSearchParams } from "~/features/accounts/search-params";
import { getAccountsOverview } from "~/features/accounts/services/account-service";
import { MonthSwitcher } from "~/shared/components/month-switcher";
import { PageHeader } from "~/shared/components/page-header";
import { isMonthKey, toMonthKey } from "~/shared/lib/dates";
import { getRequestToday } from "~/shared/lib/request-today";

export const metadata: Metadata = {
	title: "Contas",
	description:
		"Carteira, bancos e reservas: o saldo de cada lugar onde seu dinheiro fica.",
};

export default function AccountsPage({ searchParams }: PageProps<"/contas">) {
	return (
		<AccountFormProvider>
			<main className="container-app flex flex-col gap-4 py-2 md:py-6">
				<Suspense fallback={<AccountsSkeleton />}>
					<AccountsContent searchParams={searchParams} />
				</Suspense>
			</main>
			<AccountFormDialog />
		</AccountFormProvider>
	);
}

async function AccountsContent({
	searchParams,
}: Pick<PageProps<"/contas">, "searchParams">) {
	const params = await loadAccountsSearchParams(searchParams);
	const today = await getRequestToday();
	const month = isMonthKey(params.mes) ? params.mes : toMonthKey(today);
	const { items, totals } = await getAccountsOverview({ today, month });

	return (
		<>
			<PageHeader
				title="Contas"
				description="Onde seu dinheiro fica e quanto tem em cada lugar."
				actions={
					<>
						<MonthSwitcher month={month} />
						<NewAccountButton />
					</>
				}
			/>
			{items.length === 0 ? (
				<AccountsEmpty />
			) : (
				<>
					<AccountsOverview
						totals={totals}
						count={items.length}
						month={month}
					/>
					<section
						aria-label="Suas contas"
						className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
					>
						{items.map((summary) => (
							<AccountCard
								key={summary.account.id}
								summary={summary}
								month={month}
							/>
						))}
					</section>
				</>
			)}
		</>
	);
}
