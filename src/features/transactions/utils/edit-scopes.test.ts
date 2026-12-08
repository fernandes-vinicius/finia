import { describe, expect, it } from "vitest";
import {
	asksEditScope,
	editScopes,
	fixedSplitUntil,
} from "~/features/transactions/utils/edit-scopes";
import { makeTransaction } from "~/features/transactions/utils/transaction-fixtures";

const values = (...args: Parameters<typeof editScopes>) =>
	editScopes(...args).map((s) => s.value);

describe("asksEditScope", () => {
	it("pergunta em fixas e parcelas, não em transação comum", () => {
		expect(asksEditScope(makeTransaction())).toBe(false);
		expect(asksEditScope(makeTransaction({ fixed: true }))).toBe(true);
		expect(
			asksEditScope(makeTransaction({ projection: { originId: "x" } })),
		).toBe(true);
		expect(asksEditScope(makeTransaction({ fixedOriginId: "x" }))).toBe(true);
		expect(
			asksEditScope(makeTransaction({ installment: { current: 2, total: 5 } })),
		).toBe(true);
	});
});

describe("editScopes", () => {
	it("fixa e parcela: só esta, esta e as próximas, todas", () => {
		expect(values(makeTransaction({ fixedOriginId: "x" }))).toEqual([
			"one",
			"following",
			"all",
		]);
		expect(
			values(makeTransaction({ installment: { current: 1, total: 3 } })),
		).toEqual(["one", "following", "all"]);
	});

	it("desligar a fixa: sem a opção todas", () => {
		expect(
			values(makeTransaction({ fixed: true }), { stopsRepeating: true }),
		).toEqual(["one", "following"]);
	});
});

describe("fixedSplitUntil", () => {
	it("termina a fixa antiga no dia anterior a esta", () => {
		expect(fixedSplitUntil("2026-01-10", null, "2026-05-10")).toBe(
			"2026-05-09",
		);
	});

	it("mês com data mudada para depois: termina antes do dia calculado", () => {
		expect(fixedSplitUntil("2026-01-10", null, "2026-05-20")).toBe(
			"2026-05-09",
		);
	});
});
