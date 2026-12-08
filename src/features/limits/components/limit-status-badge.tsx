import { cva } from "class-variance-authority";
import type { LimitStatus } from "~/features/limits/types/limit-types";
import {
	CircleCheckIcon,
	CircleXIcon,
	type LucideIcon,
	TriangleAlertIcon,
} from "~/shared/components/icons";
import { cn } from "~/shared/lib/utils";

export const limitStatusLabels: Record<LimitStatus, string> = {
	ok: "No ritmo",
	warning: "Perto do limite",
	exceeded: "Passou do limite",
};

export const limitStatusIcons: Record<LimitStatus, LucideIcon> = {
	ok: CircleCheckIcon,
	warning: TriangleAlertIcon,
	exceeded: CircleXIcon,
};

/** Fundo suave + texto na cor de cada situação (selos e blocos de resumo). */
export const limitStatusTone: Record<LimitStatus, string> = {
	ok: "bg-chart-1/15 text-chart-4",
	warning: "bg-chart-2/20 text-accent-foreground",
	exceeded: "bg-chart-3/15 text-destructive",
};

/** Selo de situação: sempre ícone + palavra, fundo suave da cor do status. */
const badgeVariants = cva(
	"inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium text-xs",
	{ variants: { status: limitStatusTone } },
);

export function LimitStatusBadge({
	status,
	className,
}: {
	status: LimitStatus;
	className?: string;
}) {
	const Icon = limitStatusIcons[status];
	return (
		<span className={cn(badgeVariants({ status }), className)}>
			<Icon aria-hidden="true" className="size-3.5" />
			{limitStatusLabels[status]}
		</span>
	);
}
