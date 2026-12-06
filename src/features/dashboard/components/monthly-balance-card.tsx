import { MonthlyBalanceChart } from "~/features/dashboard/components/monthly-balance-chart";
import type { MonthPoint } from "~/features/transactions/utils/monthly-series";
import { Amount } from "~/shared/components/amount";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/shared/components/ui/card";
import { formatBRL } from "~/shared/lib/money";
import { cn } from "~/shared/lib/utils";

const legend = [
	{ label: "Receitas", className: "bg-chart-1" },
	{ label: "Despesas", className: "bg-chart-3" },
];

/** "Balanço mensal" do Mobills, como gráfico de linhas dos últimos 6 meses. */
export function MonthlyBalanceCard({ monthly }: { monthly: MonthPoint[] }) {
	const current = monthly[monthly.length - 1];
	const description = monthly
		.map(
			(m) =>
				`${m.label}: receitas ${formatBRL(m.incomeCents)}, despesas ${formatBRL(m.expenseCents)}`,
		)
		.join("; ");
	return (
		<Card className="h-full">
			<CardHeader className="flex flex-wrap items-start justify-between gap-4">
				<div className="flex flex-col gap-1">
					<CardTitle className="font-normal text-xl">
						<h2>Balanço mensal</h2>
					</CardTitle>
					<CardDescription>
						Receitas e despesas dos últimos 6 meses
					</CardDescription>
				</div>
				<div className="flex flex-col items-end gap-1">
					<Amount
						cents={current.balanceCents}
						size="lg"
						tone={current.balanceCents < 0 ? "expense" : "neutral"}
					/>
					<span className="text-muted-foreground text-xs">
						Balanço de {current.label.toLowerCase()}
					</span>
				</div>
			</CardHeader>
			<CardContent className="flex flex-col gap-3">
				<figure role="img" aria-label={`Balanço mensal. ${description}`}>
					<MonthlyBalanceChart data={monthly} />
				</figure>
				<ul className="flex gap-4 text-muted-foreground text-xs">
					{legend.map((item) => (
						<li key={item.label} className="flex items-center gap-1.5">
							<span
								aria-hidden="true"
								className={cn("size-2.5 rounded-full", item.className)}
							/>
							{item.label}
						</li>
					))}
				</ul>
			</CardContent>
		</Card>
	);
}
