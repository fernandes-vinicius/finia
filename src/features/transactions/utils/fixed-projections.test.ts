import { describe, expect, it } from "vitest";
import { projectFixedTransactions } from "~/features/transactions/utils/fixed-projections";
import { makeTransaction } from "~/features/transactions/utils/transaction-fixtures";

describe("projectFixedTransactions", () => {
	const rent = makeTransaction({
		id: "rent",
		description: "Aluguel",
		date: "2026-12-10",
		fixed: true,
		paid: true,
	});

	it("repete a fixa nos meses seguintes até o mês pedido, como pendente", () => {
		const projected = projectFixedTransactions([rent], "2027-02");
		expect(
			projected.map((t) => [t.date, t.paid, t.projection?.originId]),
		).toEqual([
			["2027-01-10", false, "rent"],
			["2027-02-10", false, "rent"],
		]);
		expect(projected[0].id).toBe("fixed:rent:2027-01");
	});

	it("não projeta antes nem no próprio mês da original", () => {
		expect(projectFixedTransactions([rent], "2026-12")).toEqual([]);
		expect(projectFixedTransactions([rent], "2026-11")).toEqual([]);
	});

	it("pula o mês que já foi gravado (pago ou editado)", () => {
		const january = makeTransaction({
			date: "2027-01-12",
			fixedOriginId: "rent",
		});
		const projected = projectFixedTransactions([rent, january], "2027-02");
		expect(projected.map((t) => t.date)).toEqual(["2027-02-10"]);
	});

	it("respeita o fim da fixa", () => {
		const ended = { ...rent, fixedUntil: "2027-01-31" };
		expect(
			projectFixedTransactions([ended], "2027-04").map((t) => t.date),
		).toEqual(["2027-01-10"]);
	});

	it("dia 31 cai no último dia dos meses mais curtos", () => {
		const bill = makeTransaction({
			id: "bill",
			date: "2027-01-31",
			fixed: true,
		});
		expect(
			projectFixedTransactions([bill], "2027-03").map((t) => t.date),
		).toEqual(["2027-02-28", "2027-03-31"]);
	});

	it("ignora transações que não são fixas", () => {
		expect(
			projectFixedTransactions(
				[makeTransaction({ date: "2026-12-01" })],
				"2027-06",
			),
		).toEqual([]);
	});
});
