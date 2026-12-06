"use client";

import { useQueryStates } from "nuqs";
import { transactionsSearchParams } from "~/features/transactions/search-params";
import type { TransactionTypeFilter } from "~/features/transactions/types/transaction-types";
import { ChevronDownIcon } from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "~/shared/components/ui/dropdown-menu";
import { cn } from "~/shared/lib/utils";

const options: {
	value: TransactionTypeFilter;
	label: string;
	short: string;
	dot: string;
}[] = [
	{
		value: "all",
		label: "Todas as transações",
		short: "Todas",
		dot: "bg-primary",
	},
	{ value: "expense", label: "Despesas", short: "Despesas", dot: "bg-chart-3" },
	{ value: "income", label: "Receitas", short: "Receitas", dot: "bg-chart-1" },
	{
		value: "transfer",
		label: "Transferências",
		short: "Transferências",
		dot: "bg-chart-2",
	},
];

/** Tipo de transação num menu (como no Mobills), sincronizado com `?tipo=`. */
export function TransactionTypeSelect() {
	const [{ tipo }, setParams] = useQueryStates(
		{
			tipo: transactionsSearchParams.tipo,
			pagina: transactionsSearchParams.pagina,
		},
		{ shallow: false, scroll: false },
	);
	const current = options.find((option) => option.value === tipo) ?? options[0];
	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						size="lg"
						className="h-11 rounded-full px-4"
						aria-label={`Tipo: ${current.label}`}
					/>
				}
			>
				<ChevronDownIcon />
				{current.short}
			</DropdownMenuTrigger>
			<DropdownMenuContent align="start" className="min-w-56">
				<DropdownMenuRadioGroup
					value={tipo}
					onValueChange={(next) => {
						const value = next as TransactionTypeFilter;
						setParams({ tipo: value === "all" ? null : value, pagina: null });
					}}
				>
					{options.map((option) => (
						<DropdownMenuRadioItem key={option.value} value={option.value}>
							<span
								aria-hidden="true"
								className={cn("size-2.5 rounded-full", option.dot)}
							/>
							{option.label}
						</DropdownMenuRadioItem>
					))}
				</DropdownMenuRadioGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
