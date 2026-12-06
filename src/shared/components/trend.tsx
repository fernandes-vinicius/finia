import { TrendingDownIcon, TrendingUpIcon } from "~/shared/components/icons";
import { formatPercentChange } from "~/shared/lib/percent";
import { cn } from "~/shared/lib/utils";

type TrendProps = {
	/** Variação em %; null = sem base de comparação. */
	value: number | null;
	/** Ex.: "novembro". */
	comparedTo: string;
	/** Em despesas, subir é ruim. */
	increaseIsGood?: boolean;
	className?: string;
};

/** "↗ 5,1% vs. novembro" com cor de bom/ruim. */
export function Trend({
	value,
	comparedTo,
	increaseIsGood = true,
	className,
}: TrendProps) {
	if (value === null) {
		return (
			<p className={cn("text-muted-foreground text-xs", className)}>
				Sem dados de {comparedTo}
			</p>
		);
	}
	const up = value >= 0;
	const good = up === increaseIsGood;
	const Icon = up ? TrendingUpIcon : TrendingDownIcon;
	return (
		<p
			className={cn(
				"flex items-center gap-1 text-muted-foreground text-xs",
				className,
			)}
		>
			<span
				className={cn(
					"inline-flex items-center gap-0.5 font-medium",
					good ? "text-chart-4" : "text-destructive",
				)}
			>
				<Icon aria-hidden="true" className="size-3.5" />
				<span className="sr-only">{up ? "Subiu" : "Caiu"}</span>
				{formatPercentChange(value)}
			</span>
			vs. {comparedTo}
		</p>
	);
}
