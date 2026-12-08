"use client";

import { useState } from "react";
import { TransactionDetailsDialog } from "~/features/transactions/components/transaction-details-dialog";
import { TransactionForm } from "~/features/transactions/components/transaction-form";
import { useTransactionForm } from "~/features/transactions/components/transaction-form-provider";
import { TransactionSettleDialog } from "~/features/transactions/components/transaction-settle-dialog";
import {
	type TransactionFormMode,
	type TransactionFormOptions,
	transactionTypeLabels,
} from "~/features/transactions/types/transaction-form-types";
import type { TransactionType } from "~/features/transactions/types/transaction-types";
import { FormPanel } from "~/shared/components/form-panel";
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

const FORM_ID = "transaction-form";

/** Mesmo corte do `useIsMobile` (768px); no servidor conta como celular. */
const isDesktopViewport = () =>
	typeof window !== "undefined" &&
	window.matchMedia("(min-width: 768px)").matches;
const typeDots: Record<TransactionType, string> = {
	expense: "bg-chart-3",
	income: "bg-chart-1",
	transfer: "bg-chart-2",
};

function getTitle(mode: TransactionFormMode, type: TransactionType) {
	const label = transactionTypeLabels[type].toLowerCase();
	if (mode === "edit") return `Editar ${label}`;
	if (mode === "duplicate") return `Duplicar ${label}`;
	return type === "transfer" ? "Nova transferência" : `Nova ${label}`;
}

/** Título do painel que também troca o tipo (despesa, receita, transferência). */
function TypeTitle({
	mode,
	type,
	onTypeChange,
}: {
	mode: TransactionFormMode;
	type: TransactionType;
	onTypeChange: (type: TransactionType) => void;
}) {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						variant="ghost"
						className="-ml-2 h-auto gap-2 px-2 py-1 font-heading font-normal text-2xl"
						aria-label={`${getTitle(mode, type)}. Trocar o tipo`}
					/>
				}
			>
				<span
					aria-hidden="true"
					className={cn("size-2.5 rounded-full", typeDots[type])}
				/>
				{getTitle(mode, type)}
				<ChevronDownIcon className="size-5 text-muted-foreground" />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="start" className="min-w-52">
				<DropdownMenuRadioGroup
					value={type}
					onValueChange={(value) => onTypeChange(value as TransactionType)}
				>
					{(Object.keys(transactionTypeLabels) as TransactionType[]).map(
						(option) => (
							<DropdownMenuRadioItem key={option} value={option}>
								<span
									aria-hidden="true"
									className={cn("size-2.5 rounded-full", typeDots[option])}
								/>
								{transactionTypeLabels[option]}
							</DropdownMenuRadioItem>
						),
					)}
				</DropdownMenuRadioGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

type TransactionSheetProps = {
	options: TransactionFormOptions;
	onSavedAndNew: () => void;
};

/** Conteúdo de uma "sessão" do painel: tipo e "Mais detalhes" vivem aqui. */
function TransactionSheet({ options, onSavedAndNew }: TransactionSheetProps) {
	const { state, close } = useTransactionForm();
	const [type, setType] = useState<TransactionType>(state.type);
	// Com observação ou fixa, "Mais detalhes" já abre ao lado no desktop. No
	// celular ele cobre a parte principal, então sempre começa fechado.
	const [detailsOpen, setDetailsOpen] = useState(
		() =>
			isDesktopViewport() &&
			Boolean(
				state.transaction?.note ||
					state.transaction?.fixed ||
					state.transaction?.tags.length,
			),
	);

	const footer = (
		<div className="grid w-full grid-cols-2 gap-2 md:flex md:justify-end">
			{state.mode === "edit" ? null : (
				<Button
					type="submit"
					form={FORM_ID}
					name="intent"
					value="save-and-new"
					variant="ghost"
					size="xl"
				>
					Salvar e criar nova
				</Button>
			)}
			<Button
				type="submit"
				form={FORM_ID}
				name="intent"
				value="save"
				size="xl"
				className={cn("md:min-w-40", state.mode === "edit" && "col-span-2")}
			>
				Salvar
			</Button>
		</div>
	);

	return (
		<FormPanel
			open={state.open}
			onOpenChange={(open) => {
				if (!open) close();
			}}
			title={<TypeTitle mode={state.mode} type={type} onTypeChange={setType} />}
			description="Só o valor, a descrição e a categoria são obrigatórios."
			footer={footer}
			wide={detailsOpen}
		>
			<TransactionForm
				id={FORM_ID}
				mode={state.mode}
				type={type}
				transaction={state.transaction}
				options={options}
				detailsOpen={detailsOpen}
				onDetailsOpenChange={setDetailsOpen}
				onSaved={(keepOpen) => (keepOpen ? onSavedAndNew() : close())}
			/>
		</FormPanel>
	);
}

/** Painel de transação que sobe de baixo (celular e desktop). */
export function TransactionFormDialog({
	options,
}: {
	options: TransactionFormOptions;
}) {
	const { state } = useTransactionForm();
	// Remonta a sessão a cada abertura e a cada "Salvar e criar nova".
	const [round, setRound] = useState(0);
	return (
		<>
			<TransactionSheet
				key={`${state.transaction?.id ?? "new"}-${state.type}-${state.mode}-${round}`}
				options={options}
				onSavedAndNew={() => setRound((value) => value + 1)}
			/>
			<TransactionSettleDialog accounts={options.accounts} />
			<TransactionDetailsDialog />
		</>
	);
}
