import { describe, expect, it } from "vitest";
import {
	bank,
	makeTransaction,
	salary,
	wallet,
} from "~/features/transactions/utils/transaction-fixtures";
import {
	computeAccountBalance,
	computeTotalBalance,
	groupByDate,
	summarizeTransactions,
} from "~/features/transactions/utils/transaction-summary";

describe("summarizeTransactions", () => {
	it("soma receitas e despesas e calcula o balanço", () => {
		const summary = summarizeTransactions([
			makeTransaction({
				type: "income",
				amountCents: 500000,
				category: salary,
			}),
			makeTransaction({ type: "expense", amountCents: 12000 }),
			makeTransaction({ type: "expense", amountCents: 3000, paid: false }),
		]);
		expect(summary).toEqual({
			incomeCents: 500000,
			expenseCents: 15000,
			balanceCents: 485000,
		});
	});

	it("ignora transferências e transações marcadas como ignoradas", () => {
		const summary = summarizeTransactions([
			makeTransaction({ type: "transfer", amountCents: 9999, toAccount: bank }),
			makeTransaction({ type: "expense", amountCents: 5000, ignored: true }),
		]);
		expect(summary).toEqual({
			incomeCents: 0,
			expenseCents: 0,
			balanceCents: 0,
		});
	});
});

describe("computeAccountBalance", () => {
	const today = "2026-12-15";

	it("parte do saldo inicial e considera só o que foi pago até hoje", () => {
		const transactions = [
			makeTransaction({ type: "income", amountCents: 20000, account: wallet }),
			makeTransaction({ type: "expense", amountCents: 5000, account: wallet }),
			makeTransaction({ type: "expense", amountCents: 999, paid: false }),
			makeTransaction({
				type: "expense",
				amountCents: 777,
				date: "2026-12-20",
			}),
			makeTransaction({ type: "expense", amountCents: 1, ignored: true }),
			makeTransaction({ type: "expense", amountCents: 300, account: bank }),
		];
		expect(computeAccountBalance(wallet, transactions, today)).toBe(
			10000 + 20000 - 5000,
		);
	});

	it("transferência sai de uma conta e entra na outra", () => {
		const transactions = [
			makeTransaction({
				type: "transfer",
				amountCents: 4000,
				account: bank,
				toAccount: wallet,
			}),
		];
		expect(computeAccountBalance(wallet, transactions, today)).toBe(14000);
		expect(computeAccountBalance(bank, transactions, today)).toBe(96000);
		expect(computeTotalBalance([wallet, bank], transactions, today)).toBe(
			110000,
		);
	});
});

describe("groupByDate", () => {
	it("agrupa por dia, do mais recente ao mais antigo, com o balanço do dia", () => {
		const groups = groupByDate([
			makeTransaction({ date: "2026-12-01", amountCents: 100 }),
			makeTransaction({ date: "2026-12-05", amountCents: 200 }),
			makeTransaction({
				date: "2026-12-05",
				type: "income",
				amountCents: 1000,
				category: salary,
			}),
		]);
		expect(groups.map((group) => group.date)).toEqual([
			"2026-12-05",
			"2026-12-01",
		]);
		expect(groups[0].transactions).toHaveLength(2);
		expect(groups[0].balanceCents).toBe(800);
		expect(groups[1].balanceCents).toBe(-100);
	});
});
