import { describe, expect, it } from "vitest";
import { parseSettleTransactionForm } from "~/features/transactions/schemas/settle-transaction-schema";

const base = { amount: "200,00", date: "2026-12-08", accountId: "acc-wallet" };

describe("parseSettleTransactionForm", () => {
	it("converte valor, data e conta", () => {
		const result = parseSettleTransactionForm(base);
		expect(result).toEqual({
			success: true,
			data: { amountCents: 20000, date: "2026-12-08", accountId: "acc-wallet" },
		});
	});

	it("aceita valor parcial", () => {
		const result = parseSettleTransactionForm({ ...base, amount: "75,5" });
		expect(result.success && result.data.amountCents).toBe(7550);
	});

	it("conta é opcional (transferência mantém as contas)", () => {
		const result = parseSettleTransactionForm({ ...base, accountId: "" });
		expect(result.success && result.data.accountId).toBeNull();
	});

	it("mostra todos os erros de uma vez", () => {
		const result = parseSettleTransactionForm({ amount: "0", date: "x" });
		expect(result.success).toBe(false);
		if (result.success) return;
		expect(result.errors.amount).toBe("Informe um valor maior que zero");
		expect(result.errors.date).toBe("Escolha uma data");
	});
});
