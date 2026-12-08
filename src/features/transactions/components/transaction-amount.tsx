import type { Transaction } from "~/features/transactions/types/transaction-types";
import { Amount } from "~/shared/components/amount";

type TransactionAmountProps = {
	transaction: Transaction;
	size?: "sm" | "md" | "xl";
};

/** Valor com sinal e cor do tipo; ignoradas aparecem esmaecidas. */
export function TransactionAmount({
	transaction,
	size = "md",
}: TransactionAmountProps) {
	const tone = transaction.ignored
		? "muted"
		: transaction.type === "income"
			? "income"
			: transaction.type === "expense"
				? "expense"
				: "neutral";
	return (
		<Amount
			cents={transaction.amountCents}
			tone={tone}
			size={size}
			signed={transaction.type !== "transfer"}
			className={transaction.ignored ? "line-through" : undefined}
		/>
	);
}
