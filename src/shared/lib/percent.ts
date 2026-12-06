/** Variação percentual de `previous` para `current`; null sem base. */
export function percentChange(
	current: number,
	previous: number,
): number | null {
	if (previous === 0) return null;
	return ((current - previous) / Math.abs(previous)) * 100;
}

/** "5,1%" (sem sinal: a direção é mostrada pela seta). */
export function formatPercentChange(value: number): string {
	return `${Math.abs(value).toLocaleString("pt-BR", {
		minimumFractionDigits: 1,
		maximumFractionDigits: 1,
	})}%`;
}
