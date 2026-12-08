import { describe, expect, it } from "vitest";
import { parseTransactionForm } from "~/features/transactions/schemas/transaction-form-schema";

const base = {
	type: "expense",
	amount: "45,90",
	date: "2026-12-10",
	description: "Almoço",
	categoryId: "cat-food",
	accountId: "acc-wallet",
};

describe("parseTransactionForm", () => {
	it("converte o valor para centavos e os switches para boolean", () => {
		const result = parseTransactionForm({ ...base, paid: "on" });
		expect(result.success).toBe(true);
		if (!result.success) return;
		expect(result.data).toMatchObject({
			amountCents: 4590,
			paid: true,
			ignored: false,
			repeat: null,
		});
	});

	it("exige valor maior que zero", () => {
		const result = parseTransactionForm({ ...base, amount: "0" });
		expect(result.success).toBe(false);
		if (result.success) return;
		expect(result.errors.amount).toBe("Informe um valor maior que zero");
	});

	it("mostra todos os erros de uma vez", () => {
		const result = parseTransactionForm({
			...base,
			amount: "",
			description: "",
			categoryId: "",
		});
		expect(result.success).toBe(false);
		if (result.success) return;
		expect(Object.keys(result.errors).sort()).toEqual([
			"amount",
			"categoryId",
			"description",
		]);
	});

	it("exige categoria fora das transferências", () => {
		const result = parseTransactionForm({ ...base, categoryId: "" });
		expect(result.success).toBe(false);
		if (result.success) return;
		expect(result.errors.categoryId).toBeDefined();
	});

	it("transferência exige contas diferentes e dispensa categoria", () => {
		const same = parseTransactionForm({
			...base,
			type: "transfer",
			categoryId: "",
			toAccountId: "acc-wallet",
		});
		expect(same.success).toBe(false);
		if (same.success) return;
		expect(same.errors.toAccountId).toBe(
			"Escolha uma conta diferente da de origem",
		);

		const ok = parseTransactionForm({
			...base,
			type: "transfer",
			categoryId: "",
			toAccountId: "acc-bank",
		});
		expect(ok.success).toBe(true);
	});

	it("repetir exige de 2 a 120 vezes", () => {
		expect(
			parseTransactionForm({ ...base, repeat: "on", repeatTimes: "1" }).success,
		).toBe(false);
		const result = parseTransactionForm({
			...base,
			repeat: "on",
			repeatTimes: "12",
		});
		expect(result.success && result.data.repeat).toEqual({
			times: 12,
			unit: "months",
		});
	});

	it("repetir aceita o intervalo (dias, semanas, meses, anos)", () => {
		const result = parseTransactionForm({
			...base,
			repeat: "on",
			repeatTimes: "4",
			repeatUnit: "weeks",
		});
		expect(result.success && result.data.repeat).toEqual({
			times: 4,
			unit: "weeks",
		});
		expect(
			parseTransactionForm({
				...base,
				repeat: "on",
				repeatTimes: "4",
				repeatUnit: "decades",
			}).success,
		).toBe(false);
	});

	it("despesa fixa ignora a repetição", () => {
		const result = parseTransactionForm({
			...base,
			fixed: "on",
			repeat: "on",
			repeatTimes: "1",
		});
		expect(result.success && result.data).toMatchObject({
			fixed: true,
			repeat: null,
		});
	});
});

describe("parseTransactionForm · tags", () => {
	it("lê as tags do campo escondido e ignora repetidas", () => {
		const result = parseTransactionForm({
			...base,
			tags: '["Viagem","viagem","Trabalho"]',
		});
		expect(result.success && result.data.tagNames).toEqual([
			"Viagem",
			"Trabalho",
		]);
	});

	it("sem tags vira lista vazia", () => {
		const result = parseTransactionForm(base);
		expect(result.success && result.data.tagNames).toEqual([]);
	});
});
