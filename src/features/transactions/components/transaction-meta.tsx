import type { Transaction } from "~/features/transactions/types/transaction-types";
import { RepeatIcon } from "~/shared/components/icons";
import { Badge } from "~/shared/components/ui/badge";

/** Selos ao lado da descrição: parcela, fixa, ignorada e tags. */
export function TransactionMeta({ transaction }: { transaction: Transaction }) {
	return (
		<>
			{transaction.installment ? (
				<Badge variant="secondary">
					{transaction.installment.current}/{transaction.installment.total}
				</Badge>
			) : null}
			{transaction.fixed ? (
				<Badge variant="secondary">
					<RepeatIcon aria-hidden="true" />
					Fixa
				</Badge>
			) : null}
			{transaction.ignored ? <Badge variant="outline">Ignorada</Badge> : null}
			{transaction.tags.map((tag) => (
				<Badge key={tag.id} variant="outline">
					#{tag.name}
				</Badge>
			))}
		</>
	);
}

/** "Alimentação · Carteira" ou "Nubank → Reserva" nas transferências. */
export function transactionSubtitle(transaction: Transaction): string {
	if (transaction.type === "transfer") {
		return `${transaction.account.name} → ${transaction.toAccount?.name ?? "?"}`;
	}
	return [transaction.category?.name, transaction.account.name]
		.filter(Boolean)
		.join(" · ");
}
