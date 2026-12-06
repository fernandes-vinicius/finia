import { useId } from "react";
import { appConfig } from "~/shared/lib/app-config";
import { cn } from "~/shared/lib/utils";

/**
 * Marca do Finia: as letras "fi" em traço contínuo, com o gancho do "f" em
 * arco e o pingo do "i" como uma moeda, sobre o degradê violeta → ciano.
 */
export function LogoMark({ className }: { className?: string }) {
	const gradientId = useId();
	return (
		<svg
			viewBox="0 0 32 32"
			aria-hidden="true"
			className={cn("size-8 shrink-0", className)}
		>
			<defs>
				<linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
					<stop offset="0%" stopColor="var(--chart-2)" />
					<stop offset="100%" stopColor="var(--chart-1)" />
				</linearGradient>
			</defs>
			<rect width="32" height="32" rx="10" fill={`url(#${gradientId})`} />
			<path
				d="M11.5 24V13.5a5 5 0 0 1 7.5-4.3M8 16.5h8M21.5 17.5V24"
				fill="none"
				stroke="white"
				strokeWidth="3"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<circle cx="21.5" cy="12" r="2.25" fill="white" />
		</svg>
	);
}

type LogoProps = {
	className?: string;
	/** Só o símbolo. */
	compact?: boolean;
};

export function Logo({ className, compact = false }: LogoProps) {
	return (
		<span
			className={cn(
				"inline-flex items-center gap-2.5 font-heading font-medium text-xl tracking-tight",
				className,
			)}
		>
			<LogoMark />
			<span
				className={cn(
					"group-data-[collapsible=icon]:sr-only",
					compact && "sr-only",
				)}
			>
				{appConfig.name}
			</span>
		</span>
	);
}
