import type { TransactionSummary } from "~/features/transactions/types/transaction-types";
import { Amount } from "~/shared/components/amount";
import { Trend } from "~/shared/components/trend";
import { Card, CardContent } from "~/shared/components/ui/card";
import { percentChange } from "~/shared/lib/percent";

type MonthKpisProps = {
	summary: TransactionSummary;
	previousSummary: TransactionSummary;
	/** Ex.: "novembro". */
	previousMonthName: string;
};

/** Receitas, despesas e balanço do mês com a variação vs. mês anterior. */
export function MonthKpis({
	summary,
	previousSummary,
	previousMonthName,
}: MonthKpisProps) {
	const items = [
		{
			label: "Receitas",
			cents: summary.incomeCents,
			change: percentChange(summary.incomeCents, previousSummary.incomeCents),
			increaseIsGood: true,
		},
		{
			label: "Despesas",
			cents: summary.expenseCents,
			change: percentChange(summary.expenseCents, previousSummary.expenseCents),
			increaseIsGood: false,
		},
		{
			label: "Balanço do mês",
			cents: summary.balanceCents,
			change: percentChange(summary.balanceCents, previousSummary.balanceCents),
			increaseIsGood: true,
		},
	];
	return (
		<Card className="h-full">
			<CardContent className="flex h-full flex-col justify-between gap-6">
				<dl className="flex flex-col justify-between gap-6 lg:h-full">
					{items.map((item) => (
						<div key={item.label} className="flex flex-col gap-1">
							<dt className="text-muted-foreground text-sm">{item.label}</dt>
							<dd className="flex flex-col gap-1">
								<Amount
									cents={item.cents}
									size="xl"
									tone={item.cents < 0 ? "expense" : "neutral"}
								/>
								<Trend
									value={item.change}
									comparedTo={previousMonthName}
									increaseIsGood={item.increaseIsGood}
								/>
							</dd>
						</div>
					))}
				</dl>
			</CardContent>
		</Card>
	);
}
