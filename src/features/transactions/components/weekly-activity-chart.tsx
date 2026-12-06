import type { WeekDay } from "~/features/transactions/utils/week-series";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "~/shared/components/ui/tooltip";
import { formatDayMonth } from "~/shared/lib/dates";
import { formatBRL } from "~/shared/lib/money";
import { cn } from "~/shared/lib/utils";

const series = [
	{ key: "savedCents", label: "Guardado", className: "bg-chart-2" },
	{ key: "incomeCents", label: "Receitas", className: "bg-chart-1" },
	{ key: "expenseCents", label: "Despesas", className: "bg-chart-3" },
] as const;

const dayTotal = (day: WeekDay) =>
	day.savedCents + day.incomeCents + day.expenseCents;

export function WeeklyActivityLegend() {
	return (
		<ul className="flex flex-wrap gap-4 text-muted-foreground text-xs">
			{series.map((item) => (
				<li key={item.key} className="flex items-center gap-1.5">
					<span
						aria-hidden="true"
						className={cn("size-2.5 rounded-sm", item.className)}
					/>
					{item.label}
				</li>
			))}
		</ul>
	);
}

/**
 * Barras por dia da semana: hoje em destaque, empilhado por tipo; os outros dias em cinza. Cada coluna é focável e mostra
 * o detalhe do dia no tooltip.
 */
export function WeeklyActivityChart({ week }: { week: WeekDay[] }) {
	const max = Math.max(1, ...week.map(dayTotal));
	return (
		<figure className="flex flex-col gap-2">
			<figcaption className="sr-only">
				Movimento por dia na semana atual
			</figcaption>
			<ol className="grid h-52 grid-cols-7 items-end gap-3 pb-1 sm:gap-6">
				{week.map((day) => {
					const total = dayTotal(day);
					const summary = `${day.label}, ${formatDayMonth(day.date)}: ${series
						.map((item) => `${item.label} ${formatBRL(day[item.key])}`)
						.join(", ")}`;
					return (
						<li key={day.date} className="flex h-full flex-col justify-end">
							<Tooltip>
								<TooltipTrigger
									aria-label={summary}
									className="flex h-full w-full flex-col justify-end gap-1 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
								>
									{total === 0 ? (
										<span className="h-2 rounded-full bg-muted" />
									) : day.isToday ? (
										series.map((item) =>
											day[item.key] > 0 ? (
												<span
													key={item.key}
													className={cn(
														"min-h-1.5 rounded-full",
														item.className,
													)}
													style={{ height: `${(day[item.key] / max) * 100}%` }}
												/>
											) : null,
										)
									) : (
										// Dias que não são hoje ficam neutros, como na referência.
										<span
											className="min-h-2 rounded-full bg-muted"
											style={{ height: `${(total / max) * 100}%` }}
										/>
									)}
								</TooltipTrigger>
								<TooltipContent className="flex flex-col gap-1">
									<span className="font-medium">
										{day.label}, {formatDayMonth(day.date)}
									</span>
									{series.map((item) => (
										<span
											key={item.key}
											className="flex justify-between gap-4 tabular-nums"
										>
											<span>{item.label}</span>
											<span>{formatBRL(day[item.key])}</span>
										</span>
									))}
								</TooltipContent>
							</Tooltip>
						</li>
					);
				})}
			</ol>
			<ol
				aria-hidden="true"
				className="grid grid-cols-7 gap-2 text-center text-muted-foreground text-xs sm:gap-3"
			>
				{week.map((day) => (
					<li
						key={day.date}
						className={cn(day.isToday && "font-medium text-foreground")}
					>
						{day.isToday ? "Hoje" : day.label}
					</li>
				))}
			</ol>
		</figure>
	);
}
