"use client";

import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { useState, useTransition } from "react";
import {
	CalendarIcon,
	ChevronLeftIcon,
	ChevronRightIcon,
} from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";
import {
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
} from "~/shared/components/ui/drawer";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "~/shared/components/ui/popover";
import { useIsMobile } from "~/shared/hooks/use-mobile";
import {
	currentMonthKey,
	formatMonthLabel,
	formatMonthShort,
	type MonthKey,
	shiftMonth,
} from "~/shared/lib/dates";
import { cn } from "~/shared/lib/utils";

type MonthSwitcherProps = {
	/** Mês já resolvido no servidor (`?mes=` ou o mês atual). */
	month: MonthKey;
	className?: string;
};

const MONTHS = Array.from({ length: 12 }, (_, index) =>
	String(index + 1).padStart(2, "0"),
);
const capitalize = (text: string) =>
	text.charAt(0).toUpperCase() + text.slice(1);

type MonthGridProps = {
	selected: MonthKey;
	onPick: (month: MonthKey) => void;
};

/** Ano com setas + grade 3×4 de meses. Mês escolhido em destaque, mês atual com contorno. */
function MonthGrid({ selected, onPick }: MonthGridProps) {
	const [year, setYear] = useState(Number(selected.slice(0, 4)));
	const today = currentMonthKey();
	return (
		<div className="flex flex-col gap-4">
			<div className="flex items-center justify-between">
				<Button
					variant="ghost"
					size="icon-lg"
					aria-label="Ano anterior"
					onClick={() => setYear(year - 1)}
				>
					<ChevronLeftIcon />
				</Button>
				<p
					aria-live="polite"
					className="font-heading font-medium text-lg tabular-nums"
				>
					{year}
				</p>
				<Button
					variant="ghost"
					size="icon-lg"
					aria-label="Próximo ano"
					onClick={() => setYear(year + 1)}
				>
					<ChevronRightIcon />
				</Button>
			</div>
			<div className="grid grid-cols-3 gap-2">
				{MONTHS.map((mm) => {
					const key = `${year}-${mm}`;
					const isSelected = key === selected;
					const isCurrent = key === today;
					return (
						<Button
							key={key}
							variant={isSelected ? "default" : "ghost"}
							size="lg"
							aria-pressed={isSelected}
							aria-label={`${formatMonthLabel(key)}${isCurrent ? " (mês atual)" : ""}`}
							className={cn(
								"h-11 w-full",
								isCurrent && !isSelected && "ring-1 ring-primary",
							)}
							onClick={() => onPick(key)}
						>
							{capitalize(formatMonthShort(key))}
						</Button>
					);
				})}
			</div>
			{selected === today ? null : (
				<Button
					variant="secondary"
					size="lg"
					className="w-full"
					onClick={() => onPick(today)}
				>
					<CalendarIcon />
					Voltar para este mês
				</Button>
			)}
		</div>
	);
}

/**
 * Navegação de mês sincronizada com `?mes=` (volta à página 1).
 * Setas = mês a mês; clicar no nome abre a grade de meses e anos
 * (popover no desktop, gaveta no celular).
 */
export function MonthSwitcher({ month, className }: MonthSwitcherProps) {
	const isMobile = useIsMobile();
	const [open, setOpen] = useState(false);
	const [isPending, startTransition] = useTransition();
	const [, setParams] = useQueryStates(
		{ mes: parseAsString, pagina: parseAsInteger },
		{ shallow: false, scroll: false, startTransition },
	);

	const go = (target: MonthKey) => {
		setParams({ mes: target, pagina: null });
		setOpen(false);
	};

	const label = (
		<span className={cn("transition-opacity", isPending && "opacity-60")}>
			{formatMonthLabel(month)}
		</span>
	);
	const trigger = (
		<Button
			variant="ghost"
			className="min-w-36 flex-1 rounded-full font-heading font-semibold md:flex-none"
			aria-label={`${formatMonthLabel(month)}. Escolher outro mês`}
			aria-haspopup="dialog"
			onClick={isMobile ? () => setOpen(true) : undefined}
		>
			{label}
		</Button>
	);
	const grid = <MonthGrid key={month} selected={month} onPick={go} />;

	return (
		<nav
			aria-label="Mês"
			aria-busy={isPending}
			className={cn(
				"flex w-full items-center justify-between gap-1 rounded-full bg-card p-1 md:w-auto",
				className,
			)}
		>
			<Button
				variant="ghost"
				size="icon"
				className="rounded-full"
				onClick={() => go(shiftMonth(month, -1))}
				aria-label="Mês anterior"
			>
				<ChevronLeftIcon />
			</Button>
			{isMobile ? (
				<>
					{trigger}
					<Drawer open={open} onOpenChange={setOpen}>
						<DrawerContent>
							<DrawerHeader>
								<DrawerTitle>Escolher mês</DrawerTitle>
								<DrawerDescription>
									Toque no mês que quer ver.
								</DrawerDescription>
							</DrawerHeader>
							<div className="px-4 pb-6">{grid}</div>
						</DrawerContent>
					</Drawer>
				</>
			) : (
				<Popover open={open} onOpenChange={setOpen}>
					<PopoverTrigger render={trigger} />
					<PopoverContent align="center" className="w-80">
						{grid}
					</PopoverContent>
				</Popover>
			)}
			<Button
				variant="ghost"
				size="icon"
				className="rounded-full"
				onClick={() => go(shiftMonth(month, 1))}
				aria-label="Próximo mês"
			>
				<ChevronRightIcon />
			</Button>
		</nav>
	);
}
