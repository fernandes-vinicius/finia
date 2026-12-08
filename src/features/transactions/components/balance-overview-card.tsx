import type { ReactNode } from "react";
import {
	WeeklyActivityChart,
	WeeklyActivityLegend,
} from "~/features/transactions/components/weekly-activity-chart";
import type { WeekDay } from "~/features/transactions/utils/week-series";
import { Amount } from "~/shared/components/amount";
import { Card, CardContent } from "~/shared/components/ui/card";

type BalanceOverviewCardProps = {
	currentBalanceCents: number;
	week: WeekDay[];
	/** Ação ao lado do saldo (ex.: ajustar saldo). */
	balanceAction?: ReactNode;
};

/** Card principal (desktop): saldo grande + movimento da semana. */
export function BalanceOverviewCard({
	currentBalanceCents,
	week,
	balanceAction,
}: BalanceOverviewCardProps) {
	return (
		<Card className="h-full">
			<CardContent className="flex flex-col gap-6">
				<div className="flex flex-wrap items-start justify-between gap-4">
					<div className="flex flex-col gap-1">
						<div className="flex items-center gap-3">
							<Amount cents={currentBalanceCents} size="display" />
							{balanceAction}
						</div>
						<p className="text-muted-foreground text-sm">
							Saldo atual · todas as contas
						</p>
					</div>
					<WeeklyActivityLegend />
				</div>
				<WeeklyActivityChart week={week} />
			</CardContent>
		</Card>
	);
}
