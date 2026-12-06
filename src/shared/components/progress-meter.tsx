import { cva } from "class-variance-authority";
import { cn } from "~/shared/lib/utils";

export type ProgressMeterStatus = "ok" | "warning" | "exceeded";

const indicatorVariants = cva(
	"h-full rounded-full transition-[width] duration-200 ease-standard",
	{
		variants: {
			status: {
				ok: "bg-chart-1",
				warning: "bg-chart-2",
				exceeded: "bg-chart-3",
			},
		},
	},
);

type ProgressMeterProps = {
	/** 0–100+; acima de 100 a barra fica cheia. */
	value: number;
	status: ProgressMeterStatus;
	label: string;
	className?: string;
};

/** Barra hachurada da referência visual, usada nos limites de gasto. */
export function ProgressMeter({
	value,
	status,
	label,
	className,
}: ProgressMeterProps) {
	const width = Math.min(Math.max(value, 0), 100);
	return (
		<div
			role="progressbar"
			aria-label={label}
			aria-valuemin={0}
			aria-valuemax={100}
			aria-valuenow={Math.round(value)}
			className={cn(
				"h-2.5 w-full overflow-hidden rounded-full bg-muted",
				className,
			)}
		>
			<div
				className={indicatorVariants({ status })}
				style={{ width: `${width}%` }}
			/>
		</div>
	);
}
