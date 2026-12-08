import "server-only";
import type {
	Account,
	AccountType,
} from "~/features/accounts/types/account-types";
import type {
	Category,
	CategoryColor,
	CategoryIconName,
	CategoryKind,
} from "~/features/categories/types/category-types";
import type {
	Transaction,
	TransactionType,
} from "~/features/transactions/types/transaction-types";
import type {
	FinancialAccount as AccountRow,
	Category as CategoryRow,
	Tag as TagRow,
	Transaction as TransactionRow,
} from "~/generated/prisma/client";
import { dateToDateKey } from "~/shared/lib/dates";

/** Linhas do Prisma → tipos do domínio (os mesmos usados pelas telas e utils). */

export const toCategory = (row: CategoryRow): Category => ({
	id: row.id,
	name: row.name,
	kind: row.kind as CategoryKind,
	icon: row.icon as CategoryIconName,
	color: row.color as CategoryColor,
});

export const toAccount = (row: AccountRow): Account => ({
	id: row.id,
	name: row.name,
	type: row.type as AccountType,
	initialBalanceCents: row.initialBalanceCents,
});

export type TransactionWithRelations = TransactionRow & {
	category: CategoryRow | null;
	account: AccountRow;
	toAccount: AccountRow | null;
	tags: TagRow[];
};

export const transactionInclude = {
	category: true,
	account: true,
	toAccount: true,
	tags: { orderBy: { name: "asc" } },
} as const;

export const toTransaction = (row: TransactionWithRelations): Transaction => ({
	id: row.id,
	type: row.type as TransactionType,
	amountCents: row.amountCents,
	date: dateToDateKey(row.date),
	description: row.description,
	paid: row.paid,
	ignored: row.ignored,
	fixed: row.fixed,
	fixedRule: row.fixedRule,
	fixedUntil: row.fixedUntil ? dateToDateKey(row.fixedUntil) : null,
	fixedOriginId: row.fixedOriginId,
	projection: null,
	note: row.note,
	tags: row.tags.map((tag) => ({ id: tag.id, name: tag.name })),
	updatedAt: row.updatedAt.toISOString(),
	installment:
		row.installmentCurrent && row.installmentTotal
			? { current: row.installmentCurrent, total: row.installmentTotal }
			: null,
	category: row.category ? toCategory(row.category) : null,
	account: toAccount(row.account),
	toAccount: row.toAccount ? toAccount(row.toAccount) : null,
});
