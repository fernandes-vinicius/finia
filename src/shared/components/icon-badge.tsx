import { cva, type VariantProps } from "class-variance-authority";
import type { LucideIcon } from "~/shared/components/icons";
import { cn } from "~/shared/lib/utils";

/** Ícone num quadrado (tile) ou círculo com fundo suave do tom semântico. */
const iconBadgeVariants = cva("flex shrink-0 items-center justify-center", {
	variants: {
		tone: {
			income: "bg-chart-1/15 text-chart-4",
			expense: "bg-chart-3/15 text-destructive",
			warning: "bg-chart-2/20 text-accent-foreground",
			neutral: "bg-muted text-foreground",
			brand: "bg-accent text-accent-foreground",
		},
		shape: {
			tile: "rounded-md",
			circle: "rounded-full",
		},
		size: {
			sm: "size-8 [&_svg]:size-4",
			md: "size-10 [&_svg]:size-4.5",
		},
	},
	defaultVariants: { tone: "neutral", shape: "tile", size: "md" },
});

type IconBadgeProps = VariantProps<typeof iconBadgeVariants> & {
	icon: LucideIcon;
	className?: string;
};

export function IconBadge({
	icon: Icon,
	tone,
	shape,
	size,
	className,
}: IconBadgeProps) {
	return (
		<span
			aria-hidden="true"
			className={cn(iconBadgeVariants({ tone, shape, size }), className)}
		>
			<Icon />
		</span>
	);
}
