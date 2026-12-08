/**
 * Dinheiro sempre em centavos (inteiros) para evitar erro de ponto flutuante.
 * Só convertemos para texto na borda (UI).
 */

const brl = new Intl.NumberFormat("pt-BR", {
	style: "currency",
	currency: "BRL",
});

type FormatOptions = {
	/** Força um sinal à frente do valor (ex.: listas de transações). */
	sign?: "positive" | "negative";
};

/** `123456` → `"R$ 1.234,56"`. Espaço normal no lugar do NBSP do Intl. */
export function formatBRL(cents: number, options: FormatOptions = {}): string {
	const formatted = brl.format(Math.abs(cents) / 100).replace(/\s/g, " ");
	const sign = options.sign ?? (cents < 0 ? "negative" : undefined);
	if (sign === "positive") return `+ ${formatted}`;
	if (sign === "negative") return `− ${formatted}`;
	return formatted;
}

/** Converte o texto digitado ("1.234,56", "R$ 10,5", "12.34") em centavos. */
export function parseMoneyInput(input: string): number | null {
	const cleaned = input.replace(/[R$\s]/g, "");
	if (!cleaned) return null;

	const commaCount = (cleaned.match(/,/g) ?? []).length;
	if (commaCount > 1) return null;

	let normalized: string;
	if (commaCount === 1) {
		normalized = cleaned.replace(/\./g, "").replace(",", ".");
	} else if ((cleaned.match(/\./g) ?? []).length > 1) {
		normalized = cleaned.replace(/\./g, "");
	} else {
		normalized = cleaned;
	}

	if (!/^\d+(\.\d{0,2})?$/.test(normalized)) return null;

	const [whole, fraction = ""] = normalized.split(".");
	return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

/** Como `parseMoneyInput`, mas aceita "-" na frente (saldos podem ser negativos). */
export function parseSignedMoneyInput(input: string): number | null {
	const raw = input.trim();
	const negative = raw.startsWith("-");
	const cents = parseMoneyInput(negative ? raw.slice(1) : raw);
	if (cents === null) return null;
	return negative ? -cents : cents;
}

export function sumCents(values: number[]): number {
	return values.reduce((total, value) => total + value, 0);
}

const amountFormat = new Intl.NumberFormat("pt-BR", {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2,
});

/**
 * Máscara de digitação estilo app de banco: só dígitos, enchendo os
 * centavos primeiro ("450" → "4,50"). Vazio ou zero vira "" (mostra o
 * placeholder). O resultado é lido de volta por `parseMoneyInput`.
 */
export function maskMoneyInput(
	raw: string,
	options: { allowNegative?: boolean } = {},
): string {
	const negative = Boolean(options.allowNegative) && raw.trim().startsWith("-");
	const digits = raw.replace(/\D/g, "").replace(/^0+/, "");
	if (!digits) return negative ? "-" : "";
	const formatted = amountFormat.format(Number(digits) / 100);
	return negative ? `-${formatted}` : formatted;
}
