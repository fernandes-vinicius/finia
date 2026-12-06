import { CategoryIcon } from "~/features/categories/components/category-icon";
import { LimitActions } from "~/features/limits/components/limit-actions";
import { LimitHistoryBars } from "~/features/limits/components/limit-history-bars";
import { LimitStatusBadge } from "~/features/limits/components/limit-status-badge";
import { limitPeriodLabels } from "~/features/limits/types/limit-form-types";
import type { LimitProgress } from "~/features/limits/types/limit-types";
import { limitHint } from "~/features/limits/utils/limit-copy";
import { Amount } from "~/shared/components/amount";
import { IconBadge } from "~/shared/components/icon-badge";
import { ReceiptIcon } from "~/shared/components/icons";
import { ProgressMeter } from "~/shared/components/progress-meter";
import { Badge } from "~/shared/components/ui/badge";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/shared/components/ui/card";
import { formatDayMonth } from "~/shared/lib/dates";
import { formatBRL } from "~/shared/lib/money";

type LimitCardProps = {
	progress: LimitProgress;
	history: LimitProgress[];
};

/** Um limite: quanto sobra (número grande), barra, situação e histórico. */
export function LimitCard({ progress, history }: LimitCardProps) {
	const { limit } = progress;
	const over = progress.remainingCents < 0;
	return (
		<Card className="h-full">
			<CardHeader className="flex items-start gap-3">
				{limit.category ? (
					<CategoryIcon category={limit.category} />
				) : (
					<IconBadge icon={ReceiptIcon} tone="brand" />
				)}
				<div className="flex min-w-0 flex-1 flex-col gap-1">
					<CardTitle className="font-normal text-xl">
						<h2 className="truncate">{limit.name}</h2>
					</CardTitle>
					<CardDescription className="flex flex-wrap items-center gap-2">
						<Badge variant="secondary">{limitPeriodLabels[limit.period]}</Badge>
						<span>
							{limit.category?.name ?? "Todas as despesas"} ·{" "}
							{formatDayMonth(progress.range.start)} a{" "}
							{formatDayMonth(progress.range.end)}
						</span>
					</CardDescription>
				</div>
				<CardAction>
					<LimitActions limit={limit} />
				</CardAction>
			</CardHeader>
			<CardContent className="flex flex-col gap-5">
				<div className="flex flex-wrap items-end justify-between gap-3">
					<div className="flex flex-col gap-1">
						<span className="text-muted-foreground text-sm">
							{over ? "Passou" : "Ainda pode gastar"}
						</span>
						<Amount
							cents={Math.abs(progress.remainingCents)}
							size="xl"
							tone={over ? "expense" : "neutral"}
						/>
					</div>
					<LimitStatusBadge status={progress.status} />
				</div>
				<div className="flex flex-col gap-2">
					<ProgressMeter
						value={progress.percent}
						status={progress.status}
						label={`${limit.name}: ${progress.percent}% do limite`}
					/>
					<p className="flex flex-wrap justify-between gap-2 text-sm">
						<span>
							<Amount cents={progress.spentCents} size="sm" />
							<span className="text-muted-foreground">
								{" "}
								de {formatBRL(limit.amountCents)}
							</span>
						</span>
						<span className="text-muted-foreground">{progress.percent}%</span>
					</p>
					<p className="text-muted-foreground text-xs">{limitHint(progress)}</p>
				</div>
				<LimitHistoryBars history={history} />
			</CardContent>
		</Card>
	);
}
