import { describe, expect, it } from "vitest";
import {
	summarizeAccount,
	summarizeAccounts,
} from "~/features/accounts/utils/account-summary";
import {
	bank,
	makeTransaction,
	salary,
	wallet,
} from "~/features/transactions/utils/transaction-fixtures";

const today = "2026-12-10";
const month = "2026-12";

describe("summarizeAccount", () => {
	const transactions = [
		makeTransaction({
			date: "2026-12-05",
			type: "income",
			amountCents: 50000,
			category: salary,
			account: wallet,
		}),
		makeTransaction({ date: "2026-12-06", amountCents: 2000, account: wallet }),
		makeTransaction({
			date: "2026-12-20",
			amountCents: 3000,
			account: wallet,
			paid: false,
		}),
		makeTransaction({
			date: "2026-12-08",
			amountCents: 999,
			account: wallet,
			ignored: true,
		}),
		makeTransaction({
			date: "2026-12-07",
			type: "transfer",
			amountCents: 10000,
			account: wallet,
			toAccount: bank,
		}),
		makeTransaction({
			date: "2027-01-02",
			amountCents: 7000,
			account: wallet,
			paid: false,
		}),
		makeTransaction({ date: "2026-11-30", amountCents: 1000, account: wallet }),
		makeTransaction({ date: "2026-12-09", amountCents: 4000, account: bank }),
	];

	it("calcula saldo de hoje, previsto no fim do mês e o movimento do mês", () => {
		expect(summarizeAccount(wallet, transactions, today, month)).toEqual({
			account: wallet,
			currentCents: 10000 + 50000 - 2000 - 10000 - 1000,
			forecastCents: 10000 + 50000 - 2000 - 10000 - 1000 - 3000,
			monthIncomeCents: 50000,
			monthExpenseCents: 2000 + 3000,
			monthTransfersInCents: 0,
			monthTransfersOutCents: 10000,
		});
	});

	it("transferência entra na conta de destino", () => {
		const summary = summarizeAccount(bank, transactions, today, month);
		expect(summary.currentCents).toBe(100000 + 10000 - 4000);
		expect(summary.monthTransfersInCents).toBe(10000);
	});

	it("o previsto de um mês passado é o saldo no fim daquele mês", () => {
		expect(
			summarizeAccount(wallet, transactions, today, "2026-11").forecastCents,
		).toBe(10000 - 1000);
	});
});

describe("summarizeAccounts", () => {
	it("soma saldos atual e previsto de todas as contas", () => {
		const list = [
			{
				account: wallet,
				currentCents: 100,
				forecastCents: 50,
				monthIncomeCents: 0,
				monthExpenseCents: 0,
				monthTransfersInCents: 0,
				monthTransfersOutCents: 0,
			},
			{
				account: bank,
				currentCents: 200,
				forecastCents: 300,
				monthIncomeCents: 0,
				monthExpenseCents: 0,
				monthTransfersInCents: 0,
				monthTransfersOutCents: 0,
			},
		];
		expect(summarizeAccounts(list)).toEqual({
			currentCents: 300,
			forecastCents: 350,
		});
	});
});
