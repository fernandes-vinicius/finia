import type {
	LimitProgress,
	LimitStatus,
} from "~/features/limits/types/limit-types";
import { formatDayMonth } from "~/shared/lib/dates";
import { formatBRL } from "~/shared/lib/money";
import { cn } from "~/shared/lib/utils";

const statusClass: Record<LimitStatus, string> = {
	ok: "bg-chart-1",
	warning: "bg-chart-2",
	exceeded: "bg-chart-3",
};

function periodLabel(progress: LimitProgress) {
	return progress.limit.period === "weekly"
		? formatDayMonth(progress.range.start)
		: formatDayMonth(progress.range.start).split(" ")[1];
}

/** Mini-histórico: uma barra por período anterior, com a cor da situação. */
export function LimitHistoryBars({ history }: { history: LimitProgress[] }) {
	const label = history
		.map(
			(item) =>
				`${periodLabel(item)}: ${formatBRL(item.spentCents)} (${item.percent}%)`,
		)
		.join("; ");
	return (
		<figure className="flex flex-col gap-2">
			<figcaption className="text-muted-foreground text-xs">
				{history[0]?.limit.period === "weekly"
					? "Últimas semanas"
					: "Últimos meses"}
			</figcaption>
			<div
				role="img"
				aria-label={`Histórico: ${label}`}
				className="flex flex-col gap-1"
			>
				<div className="flex h-14 items-end gap-2 border-b border-dashed pb-px">
					{history.map((item) => (
						<span
							key={item.range.start}
							className="flex h-full flex-1 items-end justify-center"
						>
							<span
								className={cn(
									"w-2.5 rounded-full",
									item.spentCents === 0
										? "min-h-1 bg-muted"
										: statusClass[item.status],
								)}
								style={{ height: `${Math.min(item.percent, 120) / 1.2}%` }}
							/>
						</span>
					))}
				</div>
				<div
					aria-hidden="true"
					className="flex gap-2 text-center text-muted-foreground text-xs"
				>
					{history.map((item) => (
						<span key={item.range.start} className="flex-1 truncate">
							{periodLabel(item)}
						</span>
					))}
				</div>
			</div>
		</figure>
	);
}
