import type { Account } from "~/features/accounts/types/account-types";
import type { Category } from "~/features/categories/types/category-types";
import type { Tag } from "~/features/tags/types/tag-types";
import type {
	Transaction,
	TransactionType,
} from "~/features/transactions/types/transaction-types";

/** Listas que alimentam os selects do formulário (carregadas no servidor). */
export type TransactionFormOptions = {
	categories: Category[];
	accounts: Account[];
	tags: Tag[];
};

export type TransactionFormMode = "create" | "edit" | "duplicate";

export type TransactionFormState = {
	open: boolean;
	mode: TransactionFormMode;
	type: TransactionType;
	transaction: Transaction | null;
};

export const transactionTypeLabels: Record<TransactionType, string> = {
	expense: "Despesa",
	income: "Receita",
	transfer: "Transferência",
};
