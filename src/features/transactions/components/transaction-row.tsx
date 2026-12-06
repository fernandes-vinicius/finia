import { TransactionAmount } from "~/features/transactions/components/transaction-amount";
import { TransactionEditTrigger } from "~/features/transactions/components/transaction-edit-trigger";
import { TransactionIcon } from "~/features/transactions/components/transaction-icon";
import {
	TransactionMeta,
	transactionSubtitle,
} from "~/features/transactions/components/transaction-meta";
import { TransactionRowActions } from "~/features/transactions/components/transaction-row-actions";
import { TransactionStatus } from "~/features/transactions/components/transaction-status";
import type { Transaction } from "~/features/transactions/types/transaction-types";
import { cn } from "~/shared/lib/utils";

/**
 * Linha do histórico. Mobile: ícone, descrição, valor e situação empilhados.
 * Desktop (md+): colunas de categoria e situação, como na referência.
 * `compact`: mantém o layout empilhado em qualquer largura (cards estreitos).
 */
export function TransactionRow({
	transaction,
	compact = false,
}: {
	transaction: Transaction;
	compact?: boolean;
}) {
	const categoryLabel =
		transaction.type === "transfer"
			? "Transferência"
			: (transaction.category?.name ?? "Sem categoria");
	return (
		<div className="group relative flex items-center gap-2 rounded-xl transition-colors focus-within:bg-muted hover:bg-muted">
			<TransactionEditTrigger
				transaction={transaction}
				className={cn(
					"grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3 pl-3",
					!compact &&
						"md:grid-cols-[minmax(0,2.2fr)_minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,1fr)]",
				)}
			>
				<span className="flex min-w-0 items-center gap-3">
					<TransactionIcon transaction={transaction} />
					<span className="flex min-w-0 flex-col gap-0.5">
						<span className="flex min-w-0 items-center gap-2">
							<span className="truncate font-medium">
								{transaction.description}
							</span>
							<span className={cn("hidden gap-1", !compact && "md:flex")}>
								<TransactionMeta transaction={transaction} />
							</span>
						</span>
						<span className="truncate text-muted-foreground text-xs">
							{transactionSubtitle(transaction)}
						</span>
					</span>
				</span>
				{compact ? null : (
					<>
						<span className="hidden text-sm md:block">{categoryLabel}</span>
						<TransactionStatus
							paid={transaction.paid}
							className="hidden md:inline-flex"
						/>
					</>
				)}
				<span className="flex flex-col items-end gap-0.5">
					<TransactionAmount transaction={transaction} size="md" />
					<TransactionStatus
						paid={transaction.paid}
						className={compact ? undefined : "md:hidden"}
					/>
				</span>
			</TransactionEditTrigger>
			<span className="pr-2">
				<TransactionRowActions transaction={transaction} />
			</span>
		</div>
	);
}
