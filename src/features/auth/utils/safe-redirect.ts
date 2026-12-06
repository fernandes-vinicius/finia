/** Só aceita caminhos internos em `?voltar=` (evita redirecionar para outro site). */
export function safeRedirect(
	target: string | null | undefined,
	fallback = "/dashboard",
): string {
	if (
		!target ||
		!target.startsWith("/") ||
		target.startsWith("//") ||
		target.startsWith("/\\")
	)
		return fallback;
	return target;
}
