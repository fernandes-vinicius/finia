import type { Account } from "~/features/accounts/types/account-types";
import type { Category } from "~/features/categories/types/category-types";
import { TransactionHistoryToolbar } from "~/features/transactions/components/transaction-history-toolbar";
import { TransactionPagination } from "~/features/transactions/components/transaction-pagination";
import { TransactionRow } from "~/features/transactions/components/transaction-row";
import type { TransactionsSearchParams } from "~/features/transactions/search-params";
import type { Transaction } from "~/features/transactions/types/transaction-types";
import { groupByDate } from "~/features/transactions/utils/transaction-summary";
import { EmptyState } from "~/shared/components/empty-state";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "~/shared/components/ui/card";
import { type DateKey, formatDateLabel } from "~/shared/lib/dates";
import type { Page } from "~/shared/lib/paginate";

type TransactionHistoryProps = {
	today: DateKey;
	page: Page<Transaction>;
	perPage: number;
	params: TransactionsSearchParams;
	categories: Category[];
	accounts: Account[];
};

const countLabel = (count: number) =>
	count === 1 ? "1 transação" : `${count} transações`;

/** Histórico do mês agrupado por dia, com filtros e paginação. */
export function TransactionHistory({
	today,
	page,
	perPage,
	params,
	categories,
	accounts,
}: TransactionHistoryProps) {
	const groups = groupByDate(page.items);
	return (
		<section
			id="historico"
			aria-labelledby="historico-titulo"
			className="scroll-mt-4"
		>
			<Card>
				<CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
					<CardTitle className="font-normal text-xl">
						<h2 id="historico-titulo">Histórico</h2>
					</CardTitle>
					<TransactionHistoryToolbar
						categories={categories}
						accounts={accounts}
					/>
				</CardHeader>
				{page.total === 0 ? (
					<CardContent>
						<EmptyState
							illustration="transactions-empty"
							title="Nenhuma transação por aqui"
							description="Troque o mês, limpe os filtros ou adicione uma transação."
						/>
					</CardContent>
				) : (
					<>
						<CardContent className="flex flex-col gap-4 px-2 md:px-4">
							{groups.map((group) => (
								<section key={group.date} aria-labelledby={`dia-${group.date}`}>
									<header className="flex items-center justify-between border-b px-3 pb-2 text-muted-foreground text-xs">
										<h3 id={`dia-${group.date}`} className="font-medium">
											<time dateTime={group.date}>
												{formatDateLabel(group.date, today)}
											</time>
										</h3>
										<span>{countLabel(group.transactions.length)}</span>
									</header>
									<ul className="flex flex-col pt-1">
										{group.transactions.map((transaction) => (
											<li key={transaction.id}>
												<TransactionRow transaction={transaction} />
											</li>
										))}
									</ul>
								</section>
							))}
						</CardContent>
						<CardFooter className="border-t">
							<TransactionPagination
								params={params}
								page={page.page}
								pageCount={page.pageCount}
								total={page.total}
								perPage={perPage}
							/>
						</CardFooter>
					</>
				)}
			</Card>
		</section>
	);
}
