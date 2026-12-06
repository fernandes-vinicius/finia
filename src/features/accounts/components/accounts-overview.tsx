import { Amount } from "~/shared/components/amount";
import { Card, CardContent } from "~/shared/components/ui/card";
import { formatMonthName, type MonthKey } from "~/shared/lib/dates";

type AccountsOverviewProps = {
	totals: { currentCents: number; forecastCents: number };
	count: number;
	month: MonthKey;
};

/** Total de todas as contas: hoje e previsto no fim do mês (com o que está pendente). */
export function AccountsOverview({
	totals,
	count,
	month,
}: AccountsOverviewProps) {
	const difference = totals.forecastCents - totals.currentCents;
	return (
		<Card>
			<CardContent className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
				<div className="flex flex-col gap-1">
					<p className="text-muted-foreground text-sm">
						Saldo de hoje · {count === 1 ? "1 conta" : `${count} contas`}
					</p>
					<Amount cents={totals.currentCents} size="display" />
				</div>
				<div className="flex flex-col gap-1 md:items-end">
					<p className="text-muted-foreground text-sm">
						Previsto no fim de {formatMonthName(month)}
					</p>
					<Amount
						cents={totals.forecastCents}
						size="xl"
						tone={totals.forecastCents < 0 ? "expense" : "neutral"}
					/>
					<p className="text-muted-foreground text-xs">
						{difference === 0 ? (
							"Nada pendente até lá."
						) : (
							<>
								<Amount
									cents={Math.abs(difference)}
									size="sm"
									tone={difference > 0 ? "income" : "expense"}
									signed
								/>{" "}
								com o que ainda está pendente
							</>
						)}
					</p>
				</div>
			</CardContent>
		</Card>
	);
}
