"use client";

import type { ReactNode } from "react";
import { useTransactionForm } from "~/features/transactions/components/transaction-form-provider";
import type { Transaction } from "~/features/transactions/types/transaction-types";
import { cn } from "~/shared/lib/utils";

/** Área clicável da linha: abre a edição da transação. */
export function TransactionEditTrigger({
	transaction,
	className,
	children,
}: {
	transaction: Transaction;
	className?: string;
	children: ReactNode;
}) {
	const { openEdit } = useTransactionForm();
	return (
		<button
			type="button"
			onClick={() => openEdit(transaction)}
			aria-label={`Editar ${transaction.description}`}
			className={cn("text-left outline-none", className)}
		>
			{children}
		</button>
	);
}
