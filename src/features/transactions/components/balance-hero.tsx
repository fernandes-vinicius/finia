import type { ReactNode } from "react";
import type { TransactionSummary } from "~/features/transactions/types/transaction-types";
import { Amount } from "~/shared/components/amount";
import { Trend } from "~/shared/components/trend";
import { Card, CardContent } from "~/shared/components/ui/card";
import { percentChange } from "~/shared/lib/percent";

type BalanceHeroProps = {
	currentBalanceCents: number;
	summary: TransactionSummary;
	previousSummary: TransactionSummary;
	previousMonthShort: string;
	/** Ação ao lado do saldo (ex.: ajustar saldo). */
	balanceAction?: ReactNode;
};

/** Resumo do mobile: saldo + receitas, despesas e balanço do mês. */
export function BalanceHero({
	currentBalanceCents,
	summary,
	previousSummary,
	previousMonthShort,
	balanceAction,
}: BalanceHeroProps) {
	const items = [
		{
			label: "Receitas",
			cents: summary.incomeCents,
			previous: previousSummary.incomeCents,
			tone: "income" as const,
			increaseIsGood: true,
		},
		{
			label: "Despesas",
			cents: summary.expenseCents,
			previous: previousSummary.expenseCents,
			tone: "expense" as const,
			increaseIsGood: false,
		},
	];
	return (
		<Card>
			<CardContent className="flex flex-col gap-4">
				<div className="flex flex-col gap-1">
					<p className="text-muted-foreground text-sm">
						Saldo atual · todas as contas
					</p>
					<div className="flex items-center justify-between gap-3">
						<Amount cents={currentBalanceCents} size="display" />
						{balanceAction}
					</div>
				</div>
				<dl className="grid grid-cols-2 gap-3">
					{items.map((item) => (
						<div
							key={item.label}
							className="flex flex-col gap-0.5 rounded-md bg-muted p-3"
						>
							<dt className="text-muted-foreground text-sm">{item.label}</dt>
							<dd className="flex flex-col gap-0.5">
								<Amount cents={item.cents} tone={item.tone} />
								<Trend
									value={percentChange(item.cents, item.previous)}
									comparedTo={previousMonthShort}
									increaseIsGood={item.increaseIsGood}
								/>
							</dd>
						</div>
					))}
					<div className="col-span-2 flex items-center justify-between gap-3 rounded-md bg-muted p-3">
						<dt className="text-muted-foreground text-sm">Balanço do mês</dt>
						<dd className="flex flex-col items-end gap-0.5">
							<Amount
								cents={summary.balanceCents}
								tone={summary.balanceCents < 0 ? "expense" : "neutral"}
							/>
							<Trend
								value={percentChange(
									summary.balanceCents,
									previousSummary.balanceCents,
								)}
								comparedTo={previousMonthShort}
							/>
						</dd>
					</div>
				</dl>
			</CardContent>
		</Card>
	);
}
