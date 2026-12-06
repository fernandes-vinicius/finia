import Link from "next/link";
import { TransactionRow } from "~/features/transactions/components/transaction-row";
import type { Transaction } from "~/features/transactions/types/transaction-types";
import { ChevronRightIcon } from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/shared/components/ui/card";

/** Últimas transações, com atalho para a lista completa. */
export function RecentTransactionsCard({
	transactions,
}: {
	transactions: Transaction[];
}) {
	return (
		<Card className="h-full">
			<CardHeader>
				<CardTitle className="font-normal text-xl">
					<h2>Últimas transações</h2>
				</CardTitle>
				<CardDescription>O que entrou e saiu por último.</CardDescription>
				<CardAction>
					<Button
						variant="ghost"
						size="sm"
						nativeButton={false}
						render={<Link href="/transacoes" />}
					>
						Ver todas
						<ChevronRightIcon data-icon="inline-end" />
					</Button>
				</CardAction>
			</CardHeader>
			<CardContent className="px-2 md:px-4">
				<ul className="flex flex-col">
					{transactions.map((transaction) => (
						<li key={transaction.id}>
							<TransactionRow transaction={transaction} compact />
						</li>
					))}
				</ul>
			</CardContent>
		</Card>
	);
}
