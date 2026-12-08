import type { Account } from "~/features/accounts/types/account-types";
import type { Category } from "~/features/categories/types/category-types";
import type { Transaction } from "~/features/transactions/types/transaction-types";

/** Fábrica para testes: só sobrescreve o que importa no caso. */
export const wallet: Account = {
	id: "acc-wallet",
	name: "Carteira",
	type: "wallet",
	initialBalanceCents: 10000,
};

export const bank: Account = {
	id: "acc-bank",
	name: "Banco",
	type: "checking",
	initialBalanceCents: 100000,
};

export const food: Category = {
	id: "cat-food",
	name: "Alimentação",
	kind: "expense",
	icon: "utensils",
	color: "chart-3",
};

export const salary: Category = {
	id: "cat-salary",
	name: "Salário",
	kind: "income",
	icon: "briefcase",
	color: "chart-1",
};

let sequence = 0;

export function makeTransaction(
	overrides: Partial<Transaction> = {},
): Transaction {
	sequence += 1;
	return {
		id: `tx-${sequence}`,
		type: "expense",
		amountCents: 1000,
		date: "2026-12-10",
		description: "Transação",
		paid: true,
		ignored: false,
		fixed: false,
		fixedRule: null,
		fixedUntil: null,
		fixedOriginId: null,
		projection: null,
		note: null,
		tags: [],
		updatedAt: null,
		installment: null,
		category: food,
		account: wallet,
		toAccount: null,
		...overrides,
	};
}
