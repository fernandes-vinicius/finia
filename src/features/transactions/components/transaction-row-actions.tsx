"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { toggleTransactionPaidAction } from "~/features/transactions/actions/transaction-actions";
import { TransactionDeleteDialog } from "~/features/transactions/components/transaction-delete-dialog";
import { useTransactionForm } from "~/features/transactions/components/transaction-form-provider";
import type { Transaction } from "~/features/transactions/types/transaction-types";
import {
	CircleCheckIcon,
	CircleDashedIcon,
	CopyIcon,
	MoreVerticalIcon,
	PencilIcon,
	TrashIcon,
} from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "~/shared/components/ui/dropdown-menu";

/** Ações da linha: editar, duplicar, efetivar (pagar/receber) ou voltar a pendente, excluir. */
export function TransactionRowActions({
	transaction,
}: {
	transaction: Transaction;
}) {
	const { openEdit, openDuplicate, openSettle } = useTransactionForm();
	const [isPending, startTransition] = useTransition();

	// Pendente abre o "Efetivar" (valor, data e conta); paga volta a pendente.
	const togglePaid = () => {
		if (!transaction.paid) {
			openSettle(transaction);
			return;
		}
		startTransition(async () => {
			const result = await toggleTransactionPaidAction(transaction.id);
			if (!result.ok) {
				toast.error(result.errors.form ?? "Não deu para atualizar.");
				return;
			}
			toast.success("Marcada como pendente");
		});
	};

	// Exclusão é definitiva: pede confirmação no próprio aviso.
	const [deleteOpen, setDeleteOpen] = useState(false);

	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label={`Ações de ${transaction.description}`}
						/>
					}
				>
					<MoreVerticalIcon />
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="min-w-48">
					<DropdownMenuItem onClick={() => openEdit(transaction)}>
						<PencilIcon />
						Editar
					</DropdownMenuItem>
					<DropdownMenuItem onClick={() => openDuplicate(transaction)}>
						<CopyIcon />
						Duplicar
					</DropdownMenuItem>
					<DropdownMenuItem disabled={isPending} onClick={togglePaid}>
						{transaction.paid ? <CircleDashedIcon /> : <CircleCheckIcon />}
						{transaction.paid
							? "Marcar como pendente"
							: transaction.type === "income"
								? "Receber"
								: "Pagar"}
					</DropdownMenuItem>
					<DropdownMenuSeparator />
					<DropdownMenuItem
						variant="destructive"
						disabled={isPending}
						onClick={() => setDeleteOpen(true)}
					>
						<TrashIcon />
						Excluir
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
			{deleteOpen ? (
				<TransactionDeleteDialog
					transaction={transaction}
					open={deleteOpen}
					onOpenChange={setDeleteOpen}
				/>
			) : null}
		</>
	);
}
