import {
	limitStatusIcons,
	limitStatusLabels,
	limitStatusTone,
} from "~/features/limits/components/limit-status-badge";
import type { LimitStatus } from "~/features/limits/types/limit-types";
import type { LimitsSummary as Summary } from "~/features/limits/utils/limit-history";
import { Amount } from "~/shared/components/amount";
import { Card, CardContent } from "~/shared/components/ui/card";
import { cn } from "~/shared/lib/utils";

const order: LimitStatus[] = ["ok", "warning", "exceeded"];

/** Resumo no topo: quanto ainda dá pra gastar e como estão os limites. */
export function LimitsSummary({ summary }: { summary: Summary }) {
	return (
		<Card>
			<CardContent className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
				<div className="flex flex-col gap-1">
					<p className="text-muted-foreground text-sm">
						Ainda dá pra gastar dentro dos limites
					</p>
					<Amount cents={summary.remainingCents} size="display" />
				</div>
				{/* Um bloco por situação: número em cima, ícone + palavra embaixo. */}
				<dl className="grid grid-cols-3 gap-2 md:w-md">
					{order.map((status) => {
						const Icon = limitStatusIcons[status];
						return (
							<div
								key={status}
								className={cn(
									"flex flex-col-reverse justify-end gap-1 rounded-2xl p-3",
									limitStatusTone[status],
								)}
							>
								<dt className="flex items-start gap-1 font-medium text-xs leading-tight">
									<Icon aria-hidden="true" className="size-3.5 shrink-0" />
									{limitStatusLabels[status]}
								</dt>
								<dd className="font-heading font-light text-3xl text-foreground tabular-nums">
									{summary[status]}
									<span className="sr-only">
										{" "}
										{summary[status] === 1 ? "limite" : "limites"}
									</span>
								</dd>
							</div>
						);
					})}
				</dl>
			</CardContent>
		</Card>
	);
}
