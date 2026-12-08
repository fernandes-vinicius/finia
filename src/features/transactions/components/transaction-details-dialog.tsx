"use client";

import { type ReactNode, useTransition } from "react";
import { toast } from "sonner";
import { toggleTransactionPaidAction } from "~/features/transactions/actions/transaction-actions";
import { TransactionAmount } from "~/features/transactions/components/transaction-amount";
import { useTransactionForm } from "~/features/transactions/components/transaction-form-provider";
import { TransactionIcon } from "~/features/transactions/components/transaction-icon";
import { TransactionStatus } from "~/features/transactions/components/transaction-status";
import { transactionTypeLabels } from "~/features/transactions/types/transaction-form-types";
import type { Transaction } from "~/features/transactions/types/transaction-types";
import { FormPanel } from "~/shared/components/form-panel";
import {
	ArrowLeftRightIcon,
	CalendarIcon,
	CircleCheckIcon,
	CircleDashedIcon,
	type LucideIcon,
	NotebookPenIcon,
	PencilIcon,
	RepeatIcon,
	TagIcon,
	TagsIcon,
	WalletIcon,
} from "~/shared/components/icons";
import { Badge } from "~/shared/components/ui/badge";
import { Button } from "~/shared/components/ui/button";
import { formatDateLabel, formatShortDate, todayKey } from "~/shared/lib/dates";

/**
 * Detalhe rápido (como no Mobills): tocar numa transação da lista mostra os
 * dados; dali dá para editar ou pagar/receber.
 */
export function TransactionDetailsDialog() {
	const { viewing, closeDetails, openEdit, openSettle } = useTransactionForm();
	const [isPending, startTransition] = useTransition();
	const transaction = viewing;

	const settleLabel = transaction?.type === "income" ? "Receber" : "Pagar";

	const markPending = (target: Transaction) =>
		startTransition(async () => {
			const result = await toggleTransactionPaidAction(target.id);
			if (!result.ok) {
				toast.error(result.errors.form ?? "Não deu para atualizar.");
				return;
			}
			toast.success("Marcada como pendente");
			closeDetails();
		});

	return (
		<FormPanel
			open={Boolean(transaction)}
			onOpenChange={(open) => {
				if (!open) closeDetails();
			}}
			title={transaction ? transactionTypeLabels[transaction.type] : ""}
			description="Detalhes da transação."
			footer={
				transaction ? (
					<div className="grid w-full grid-cols-1 gap-2 md:flex md:justify-end">
						<Button
							size="xl"
							className="md:order-2 md:min-w-40"
							onClick={() => {
								closeDetails();
								openEdit(transaction);
							}}
						>
							<PencilIcon data-icon="inline-start" />
							Editar
						</Button>
						{transaction.paid ? (
							<Button
								variant="outline"
								size="xl"
								disabled={isPending}
								onClick={() => markPending(transaction)}
							>
								<CircleDashedIcon data-icon="inline-start" />
								Marcar como pendente
							</Button>
						) : (
							<Button
								variant="outline"
								size="xl"
								onClick={() => {
									closeDetails();
									openSettle(transaction);
								}}
							>
								<CircleCheckIcon data-icon="inline-start" />
								{settleLabel}
							</Button>
						)}
					</div>
				) : null
			}
		>
			{transaction ? <DetailsBody transaction={transaction} /> : null}
		</FormPanel>
	);
}

function DetailsBody({ transaction }: { transaction: Transaction }) {
	const isTransfer = transaction.type === "transfer";
	return (
		<div className="flex flex-col gap-6 pt-2">
			<div className="flex items-center gap-3">
				<TransactionIcon transaction={transaction} />
				<div className="flex min-w-0 flex-1 flex-col gap-1">
					<span className="truncate font-medium text-lg">
						{transaction.description}
					</span>
					<span className="flex flex-wrap items-center gap-2">
						<TransactionStatus paid={transaction.paid} />
						{transaction.installment ? (
							<Badge variant="secondary">
								Parcela {transaction.installment.current}/
								{transaction.installment.total}
							</Badge>
						) : null}
						{transaction.fixed || transaction.projection ? (
							<Badge variant="secondary">
								<RepeatIcon aria-hidden="true" />
								Fixa
							</Badge>
						) : null}
						{transaction.ignored ? (
							<Badge variant="outline">Ignorada</Badge>
						) : null}
					</span>
				</div>
			</div>

			<div className="rounded-md bg-muted p-4">
				<span className="text-muted-foreground text-sm">Valor</span>
				<div>
					<TransactionAmount transaction={transaction} size="xl" />
				</div>
			</div>

			<dl className="grid grid-cols-2 gap-x-4 gap-y-5">
				<Detail icon={CalendarIcon} label="Data">
					{formatDateLabel(transaction.date, todayKey())}
					<span className="block text-muted-foreground text-sm">
						{formatShortDate(transaction.date)}
					</span>
				</Detail>
				{isTransfer ? (
					<Detail icon={ArrowLeftRightIcon} label="Contas">
						{transaction.account.name} → {transaction.toAccount?.name ?? "?"}
					</Detail>
				) : (
					<Detail icon={WalletIcon} label="Conta">
						{transaction.account.name}
					</Detail>
				)}
				{isTransfer ? null : (
					<Detail icon={TagIcon} label="Categoria">
						{transaction.category?.name ?? "Sem categoria"}
					</Detail>
				)}
				<Detail icon={TagsIcon} label="Tags" className="col-span-2">
					{transaction.tags.length > 0 ? (
						<span className="flex flex-wrap gap-2">
							{transaction.tags.map((tag) => (
								<Badge key={tag.id} variant="secondary">
									#{tag.name}
								</Badge>
							))}
						</span>
					) : (
						<span className="text-muted-foreground">Nenhuma</span>
					)}
				</Detail>
				<Detail
					icon={NotebookPenIcon}
					label="Observação"
					className="col-span-2"
				>
					{transaction.note ? (
						<span className="whitespace-pre-line">{transaction.note}</span>
					) : (
						<span className="text-muted-foreground">Nenhuma</span>
					)}
				</Detail>
			</dl>
		</div>
	);
}

function Detail({
	icon: Icon,
	label,
	children,
	className,
}: {
	icon: LucideIcon;
	label: string;
	children: ReactNode;
	className?: string;
}) {
	return (
		<div className={className}>
			<dt className="flex items-center gap-2 text-muted-foreground text-sm">
				<Icon aria-hidden="true" className="size-4" />
				{label}
			</dt>
			<dd className="mt-1 pl-6 font-medium">{children}</dd>
		</div>
	);
}
