import { describe, expect, it } from "vitest";
import type { TransactionFilters } from "~/features/transactions/types/transaction-types";
import {
	filterTransactions,
	sortByDateDesc,
} from "~/features/transactions/utils/transaction-filters";
import {
	bank,
	makeTransaction,
	salary,
} from "~/features/transactions/utils/transaction-fixtures";

const noFilters: TransactionFilters = {
	type: "all",
	q: "",
	categories: [],
	accounts: [],
	status: "all",
};
const december = { start: "2026-12-01", end: "2026-12-31" };

describe("filterTransactions", () => {
	const lunch = makeTransaction({ description: "Almoço no Restaurante" });
	const pay = makeTransaction({
		type: "income",
		description: "Salário",
		category: salary,
		account: bank,
	});
	const pending = makeTransaction({ description: "Energia", paid: false });
	const november = makeTransaction({ date: "2026-11-30" });
	const all = [lunch, pay, pending, november];

	it("mantém só as transações do intervalo", () => {
		expect(filterTransactions(all, noFilters, december)).toEqual([
			lunch,
			pay,
			pending,
		]);
	});

	it("filtra por tipo", () => {
		expect(
			filterTransactions(all, { ...noFilters, type: "income" }, december),
		).toEqual([pay]);
	});

	it("busca na descrição sem diferenciar acento e maiúsculas", () => {
		expect(
			filterTransactions(all, { ...noFilters, q: "almoco" }, december),
		).toEqual([lunch]);
		expect(
			filterTransactions(all, { ...noFilters, q: "SALÁRIO" }, december),
		).toEqual([pay]);
	});

	it("busca também no nome da categoria", () => {
		expect(
			filterTransactions(all, { ...noFilters, q: "alimentação" }, december),
		).toEqual([lunch, pending]);
	});

	it("filtra por categorias, contas e situação", () => {
		expect(
			filterTransactions(
				all,
				{ ...noFilters, categories: [salary.id] },
				december,
			),
		).toEqual([pay]);
		expect(
			filterTransactions(all, { ...noFilters, accounts: [bank.id] }, december),
		).toEqual([pay]);
		expect(
			filterTransactions(all, { ...noFilters, status: "pending" }, december),
		).toEqual([pending]);
	});
});

describe("sortByDateDesc", () => {
	it("dia mais recente primeiro; no dia, pendentes no topo e a recém-paga no fim", () => {
		const ids = sortByDateDesc([
			makeTransaction({ id: "old", date: "2026-12-09" }),
			makeTransaction({
				id: "paid-now",
				paid: true,
				updatedAt: "2026-12-10T15:00:00.000Z",
			}),
			makeTransaction({ id: "pending-a", paid: false }),
			makeTransaction({
				id: "paid-before",
				paid: true,
				updatedAt: "2026-12-10T09:00:00.000Z",
			}),
			makeTransaction({ id: "pending-b", paid: false, type: "income" }),
		]).map((t) => t.id);
		expect(ids).toEqual([
			"pending-a",
			"pending-b",
			"paid-before",
			"paid-now",
			"old",
		]);
	});
});
