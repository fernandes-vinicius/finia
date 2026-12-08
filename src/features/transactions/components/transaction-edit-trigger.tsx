"use client";

import type { ReactNode } from "react";
import { useTransactionForm } from "~/features/transactions/components/transaction-form-provider";
import type { Transaction } from "~/features/transactions/types/transaction-types";
import { cn } from "~/shared/lib/utils";

/** Área clicável da linha: abre o detalhe rápido (editar/pagar ficam lá). */
export function TransactionEditTrigger({
	transaction,
	className,
	children,
}: {
	transaction: Transaction;
	className?: string;
	children: ReactNode;
}) {
	const { openDetails } = useTransactionForm();
	return (
		<button
			type="button"
			onClick={() => openDetails(transaction)}
			aria-label={`Ver ${transaction.description}`}
			className={cn("text-left outline-none", className)}
		>
			{children}
		</button>
	);
}
