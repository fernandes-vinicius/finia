import type { Transaction } from "~/features/transactions/types/transaction-types";
import type { DeleteScope } from "~/features/transactions/utils/delete-scopes";
import { fixedDateForMonth } from "~/features/transactions/utils/fixed-rule";
import { addDays, type DateKey, toMonthKey } from "~/shared/lib/dates";

/** Até onde a edição vai: só esta, esta e as próximas, ou todas (mesmos valores da exclusão). */
export type EditScope = DeleteScope;

type ScopeOption = { value: EditScope; label: string; description: string };

/** Faz parte de uma fixa (original, mês calculado ou mês gravado). */
export function isFixedSeries(transaction: Transaction): boolean {
	return Boolean(
		transaction.fixed || transaction.projection || transaction.fixedOriginId,
	);
}

/** Editar esta transação pergunta o alcance (fixas e parcelas), como no Mobills. */
export function asksEditScope(transaction: Transaction): boolean {
	return isFixedSeries(transaction) || Boolean(transaction.installment);
}

/**
 * Opções ao salvar a edição. `stopsRepeating`: a pessoa desligou "fixa"; aí
 * "todas" não faz sentido e "esta e as próximas" vira parar de repetir.
 */
export function editScopes(
	transaction: Transaction,
	{ stopsRepeating = false }: { stopsRepeating?: boolean } = {},
): ScopeOption[] {
	if (isFixedSeries(transaction)) {
		if (stopsRepeating)
			return [
				{
					value: "one",
					label: "Só esta",
					description: "Só este mês sai da fixa. Os outros continuam.",
				},
				{
					value: "following",
					label: "Parar de repetir a partir desta",
					description:
						"Esta fica como transação comum e os próximos meses pendentes somem.",
				},
			];
		return [
			{
				value: "one",
				label: "Só esta",
				description: "Os outros meses continuam como estão.",
			},
			{
				value: "following",
				label: "Esta e as próximas",
				description: "Os meses anteriores não mudam.",
			},
			{
				value: "all",
				label: "Todas",
				description:
					"Inclusive os meses anteriores. O status de pago não muda.",
			},
		];
	}
	if (transaction.installment)
		return [
			{
				value: "one",
				label: "Só esta parcela",
				description: "As outras parcelas continuam como estão.",
			},
			{
				value: "following",
				label: "Esta e as próximas parcelas",
				description: "As parcelas anteriores não mudam.",
			},
			{
				value: "all",
				label: "Todas as parcelas",
				description: "O status de pago de cada uma não muda.",
			},
		];
	return [{ value: "one", label: "Salvar", description: "" }];
}

/**
 * Último dia da fixa antiga quando ela é dividida num mês: o dia anterior a
 * esta transação ou ao dia calculado daquele mês (o que vier primeiro), para
 * a fixa antiga não reaparecer nesse mês.
 */
export function fixedSplitUntil(
	originDate: DateKey,
	rule: string | null,
	itemDate: DateKey,
): DateKey {
	const projected = fixedDateForMonth(originDate, rule, toMonthKey(itemDate));
	return addDays(projected < itemDate ? projected : itemDate, -1);
}
