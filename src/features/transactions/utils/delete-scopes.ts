import type { Transaction } from "~/features/transactions/types/transaction-types";

/** Até onde a exclusão vai: só esta, esta e as próximas, ou todas da série/fixa. */
export type DeleteScope = "one" | "following" | "all";
export const deleteScopeValues: readonly DeleteScope[] = [
	"one",
	"following",
	"all",
];

type ScopeOption = { value: DeleteScope; label: string; description: string };

/** Opções de exclusão, como no Mobills: fixas e parcelas perguntam o alcance. */
export function deleteScopes(transaction: Transaction): ScopeOption[] {
	if (
		transaction.fixed ||
		transaction.projection ||
		transaction.fixedOriginId
	) {
		return [
			{
				value: "one",
				label: "Só esta",
				description: "Os outros meses continuam.",
			},
			{
				value: "following",
				label: "Esta e as próximas",
				description: "Os meses anteriores continuam.",
			},
			{
				value: "all",
				label: "Todas",
				description: "Inclusive os meses já pagos.",
			},
		];
	}
	if (transaction.installment) {
		return [
			{
				value: "one",
				label: "Só esta parcela",
				description: "As outras parcelas continuam.",
			},
			{
				value: "following",
				label: "Esta e as próximas parcelas",
				description: "As parcelas anteriores continuam.",
			},
			{
				value: "all",
				label: "Todas as parcelas",
				description: "Inclusive as já pagas.",
			},
		];
	}
	return [
		{ value: "one", label: "Excluir", description: "Não dá para desfazer." },
	];
}
