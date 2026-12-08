import type { Account } from "~/features/accounts/types/account-types";
import type { Category } from "~/features/categories/types/category-types";
import type { Tag } from "~/features/tags/types/tag-types";
import type { DateKey } from "~/shared/lib/dates";

export type TransactionType = "expense" | "income" | "transfer";

export type TransactionStatus = "paid" | "pending";

export type Transaction = {
	id: string;
	type: TransactionType;
	/** Sempre positivo; o sinal vem do `type`. */
	amountCents: number;
	date: DateKey;
	description: string;
	paid: boolean;
	/** Não entra nos totais (igual ao "Ignorar transação" do Mobills). */
	ignored: boolean;
	fixed: boolean;
	/** Fixa: regra de repetição (ver `fixed-rule.ts`); null = mesmo dia do mês. */
	fixedRule: string | null;
	/** Fixa: último dia em que vale (null = sem fim). */
	fixedUntil: DateKey | null;
	/** Mês gravado de uma fixa: id da fixa original. */
	fixedOriginId: string | null;
	/**
	 * Mês futuro de uma fixa, calculado (não existe no banco). Ao pagar ou
	 * editar, vira uma transação de verdade ligada à original.
	 */
	projection: { originId: string } | null;
	note: string | null;
	/** Tags opcionais, em ordem alfabética. */
	tags: Tag[];
	/** Última alteração (ISO); ordena as pagas do dia: a recém-paga vai para o fim. */
	updatedAt: string | null;
	installment: { current: number; total: number } | null;
	category: Category | null;
	account: Account;
	/** Conta de destino, só em transferências. */
	toAccount: Account | null;
};

export type TransactionTypeFilter = "all" | TransactionType;
export type TransactionStatusFilter = "all" | TransactionStatus;

export type TransactionFilters = {
	type: TransactionTypeFilter;
	q: string;
	categories: string[];
	accounts: string[];
	status: TransactionStatusFilter;
};

export type TransactionSummary = {
	incomeCents: number;
	expenseCents: number;
	balanceCents: number;
};

export type TransactionDayGroup = {
	date: DateKey;
	transactions: Transaction[];
	/** Receitas − despesas do dia (sem transferências e ignoradas). */
	balanceCents: number;
};
