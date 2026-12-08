/** Resposta padrão das Server Actions: ok ou erros por campo (mensagens prontas). */
export type ActionResult<T = undefined> =
	| ({ ok: true } & (T extends undefined ? object : { data: T }))
	| { ok: false; errors: Partial<Record<string, string>> };

export const actionError = (
	message: string,
	field = "form",
): { ok: false; errors: Partial<Record<string, string>> } => ({
	ok: false,
	errors: { [field]: message },
});
