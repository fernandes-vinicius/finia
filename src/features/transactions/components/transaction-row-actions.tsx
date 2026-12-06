"use client";

import { toast } from "sonner";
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

/** Ações da linha: editar, duplicar, marcar como pago/pendente, excluir. */
export function TransactionRowActions({
	transaction,
}: {
	transaction: Transaction;
}) {
	const { openEdit, openDuplicate } = useTransactionForm();
	return (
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
				<DropdownMenuItem
					onClick={() =>
						toast.success(
							transaction.paid ? "Marcada como pendente" : "Marcada como paga",
						)
					}
				>
					{transaction.paid ? <CircleDashedIcon /> : <CircleCheckIcon />}
					{transaction.paid ? "Marcar como pendente" : "Marcar como paga"}
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem
					variant="destructive"
					onClick={() =>
						toast("Transação excluída", {
							description: transaction.description,
							action: {
								label: "Desfazer",
								onClick: () => toast.success("Restaurada"),
							},
						})
					}
				>
					<TrashIcon />
					Excluir
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
