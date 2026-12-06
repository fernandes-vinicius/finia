import { LimitStatusBadge } from "~/features/limits/components/limit-status-badge";
import type { LimitStatus } from "~/features/limits/types/limit-types";
import type { LimitsSummary as Summary } from "~/features/limits/utils/limit-history";
import { Amount } from "~/shared/components/amount";
import { Card, CardContent } from "~/shared/components/ui/card";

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
				<dl className="grid grid-cols-3 gap-3 md:flex md:gap-8">
					{order.map((status) => (
						<div key={status} className="flex flex-col gap-2">
							<dt>
								<LimitStatusBadge status={status} />
							</dt>
							<dd className="font-heading font-light text-3xl tabular-nums">
								{summary[status]}
								<span className="sr-only">
									{" "}
									{summary[status] === 1 ? "limite" : "limites"}
								</span>
							</dd>
						</div>
					))}
				</dl>
			</CardContent>
		</Card>
	);
}
