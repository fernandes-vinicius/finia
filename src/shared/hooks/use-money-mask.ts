"use client";

import { type ChangeEvent, useState } from "react";
import { maskMoneyInput } from "~/shared/lib/money";

/**
 * Estado de um campo de dinheiro com máscara automática ("450" → "4,50").
 * Espalhe o retorno no input: `<input {...useMoneyMask(valorInicial)} />`.
 */
export function useMoneyMask(
	initial = "",
	options: { allowNegative?: boolean } = {},
) {
	const [value, setValue] = useState(() => maskMoneyInput(initial, options));
	return {
		value,
		onChange: (event: ChangeEvent<HTMLInputElement>) =>
			setValue(maskMoneyInput(event.target.value, options)),
		inputMode: "numeric" as const,
	};
}
