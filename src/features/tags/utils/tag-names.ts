export const MAX_TAGS = 10;
export const MAX_TAG_LENGTH = 30;

/** "  #viagem   praia " → "viagem praia". */
export function normalizeTagName(name: string): string {
	return name
		.replace(/^#+/, "")
		.trim()
		.replace(/\s+/g, " ")
		.replace(/^#+/, "")
		.slice(0, MAX_TAG_LENGTH)
		.trim();
}

/**
 * Lista de tags vinda do formulário (JSON num campo escondido): normaliza,
 * descarta vazias e repetidas (sem diferenciar maiúsculas) e limita a quantidade.
 */
export function parseTagNames(raw: string): string[] {
	let values: unknown;
	try {
		values = raw ? JSON.parse(raw) : [];
	} catch {
		return [];
	}
	if (!Array.isArray(values)) return [];
	const seen = new Set<string>();
	const names: string[] = [];
	for (const value of values) {
		if (typeof value !== "string") continue;
		const name = normalizeTagName(value);
		const key = name.toLocaleLowerCase("pt-BR");
		if (!name || seen.has(key)) continue;
		seen.add(key);
		names.push(name);
		if (names.length === MAX_TAGS) break;
	}
	return names;
}
