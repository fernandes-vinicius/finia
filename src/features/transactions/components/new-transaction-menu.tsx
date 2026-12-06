"use client";

import { useTransactionForm } from "~/features/transactions/components/transaction-form-provider";
import { transactionTypeLabels } from "~/features/transactions/types/transaction-form-types";
import type { TransactionType } from "~/features/transactions/types/transaction-types";
import { IconBadge } from "~/shared/components/icon-badge";
import {
	ArrowDownLeftIcon,
	ArrowLeftRightIcon,
	ArrowUpRightIcon,
	type LucideIcon,
	PlusIcon,
} from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "~/shared/components/ui/dropdown-menu";

const options: {
	type: TransactionType;
	icon: LucideIcon;
	tone: "expense" | "income" | "neutral";
	hint: string;
}[] = [
	{
		type: "expense",
		icon: ArrowUpRightIcon,
		tone: "expense",
		hint: "Compras, contas e gastos",
	},
	{
		type: "income",
		icon: ArrowDownLeftIcon,
		tone: "income",
		hint: "Salário, vendas e entradas",
	},
	{
		type: "transfer",
		icon: ArrowLeftRightIcon,
		tone: "neutral",
		hint: "Entre as suas contas",
	},
];

type NewTransactionMenuProps = {
	/**
	 * `default`: largura total (sidebar); `inline`: no cabeçalho da página;
	 * `fab`: botão redondo central da barra inferior do mobile.
	 */
	variant?: "default" | "inline" | "fab";
};

/** Botão "Novo" do Mobills: Despesa, Receita ou Transferência. */
export function NewTransactionMenu({
	variant = "default",
}: NewTransactionMenuProps) {
	const { openNew } = useTransactionForm();
	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					variant === "fab" ? (
						<Button
							size="icon-lg"
							aria-label="Nova transação"
							className="size-14 rounded-full shadow-lg [&_svg:not([class*='size-'])]:size-6"
						/>
					) : (
						<Button
							size="xl"
							aria-label={variant === "inline" ? undefined : "Novo"}
							className={
								variant === "inline"
									? undefined
									: "w-full group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:px-0"
							}
						/>
					)
				}
			>
				<PlusIcon />
				{variant === "fab" ? null : (
					<span className="group-data-[collapsible=icon]:sr-only">
						{variant === "inline" ? "Nova transação" : "Novo"}
					</span>
				)}
			</DropdownMenuTrigger>
			<DropdownMenuContent
				align={
					variant === "fab" ? "center" : variant === "inline" ? "end" : "start"
				}
				side={variant === "fab" ? "top" : "bottom"}
				sideOffset={8}
				className="w-64"
			>
				{options.map(({ type, icon, tone, hint }) => (
					<DropdownMenuItem
						key={type}
						onClick={() => openNew(type)}
						className="gap-3"
					>
						<IconBadge icon={icon} tone={tone} size="sm" />
						<span className="flex flex-col">
							<span className="font-medium">{transactionTypeLabels[type]}</span>
							<span className="text-muted-foreground text-xs">{hint}</span>
						</span>
					</DropdownMenuItem>
				))}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
