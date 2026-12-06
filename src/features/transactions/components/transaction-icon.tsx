import { categoryIcons } from "~/features/categories/utils/category-icons";
import type { Transaction } from "~/features/transactions/types/transaction-types";
import { IconBadge } from "~/shared/components/icon-badge";
import { ArrowLeftRightIcon, CircleIcon } from "~/shared/components/icons";

const tones = {
	income: "income",
	expense: "expense",
	transfer: "neutral",
} as const;

/** Tile com o ícone da categoria, tingido pelo tipo (receita/despesa/transferência). */
export function TransactionIcon({ transaction }: { transaction: Transaction }) {
	const icon =
		transaction.type === "transfer"
			? ArrowLeftRightIcon
			: transaction.category
				? categoryIcons[transaction.category.icon]
				: CircleIcon;
	return <IconBadge icon={icon} tone={tones[transaction.type]} />;
}
