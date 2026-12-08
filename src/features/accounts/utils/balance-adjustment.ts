/** Nome da transação criada ao ajustar o saldo (como no Mobills). */
export const BALANCE_ADJUSTMENT_DESCRIPTION = "Ajuste de saldo";

export type BalanceAdjustment = {
	type: "income" | "expense";
	amountCents: number;
};

/**
 * O que lançar para o saldo calculado virar o saldo real: despesa se tem menos
 * dinheiro do que o app acha, receita se tem mais, nada se já bate.
 */
export function balanceAdjustment(
	currentCents: number,
	targetCents: number,
): BalanceAdjustment | null {
	const difference = targetCents - currentCents;
	if (difference === 0) return null;
	return {
		type: difference > 0 ? "income" : "expense",
		amountCents: Math.abs(difference),
	};
}
