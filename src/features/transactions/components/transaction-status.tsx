import { CircleCheckIcon, Clock3Icon } from "~/shared/components/icons";
import { cn } from "~/shared/lib/utils";

/** Situação sempre com ícone + palavra. Pendente é neutro: espera não é alarme. */
export function TransactionStatus({
	paid,
	className,
}: {
	paid: boolean;
	className?: string;
}) {
	const Icon = paid ? CircleCheckIcon : Clock3Icon;
	return (
		<span
			className={cn(
				"inline-flex items-center gap-1 font-medium text-xs",
				paid ? "text-chart-4" : "text-muted-foreground",
				className,
			)}
		>
			<Icon aria-hidden="true" className="size-3.5" />
			{paid ? "Pago" : "Pendente"}
		</span>
	);
}
