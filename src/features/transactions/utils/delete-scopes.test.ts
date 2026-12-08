import { describe, expect, it } from "vitest";
import { deleteScopes } from "~/features/transactions/utils/delete-scopes";
import { makeTransaction } from "~/features/transactions/utils/transaction-fixtures";

const values = (t: Parameters<typeof deleteScopes>[0]) =>
	deleteScopes(t).map((s) => s.value);

describe("deleteScopes", () => {
	it("transação comum: só excluir", () => {
		expect(values(makeTransaction())).toEqual(["one"]);
	});

	it("fixa (original, mês calculado ou mês gravado): só esta, esta e as próximas, todas", () => {
		expect(values(makeTransaction({ fixed: true }))).toEqual([
			"one",
			"following",
			"all",
		]);
		expect(values(makeTransaction({ projection: { originId: "x" } }))).toEqual([
			"one",
			"following",
			"all",
		]);
		expect(values(makeTransaction({ fixedOriginId: "x" }))).toEqual([
			"one",
			"following",
			"all",
		]);
	});

	it("parcelada: só esta parcela, esta e as próximas, todas", () => {
		const scopes = deleteScopes(
			makeTransaction({ installment: { current: 2, total: 5 } }),
		);
		expect(scopes.map((s) => s.label)).toEqual([
			"Só esta parcela",
			"Esta e as próximas parcelas",
			"Todas as parcelas",
		]);
	});
});
