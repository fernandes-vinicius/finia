import "server-only";
import type { Tag, TagWithUsage } from "~/features/tags/types/tag-types";
import { prisma } from "~/shared/lib/prisma";

/** Tags do usuário, em ordem alfabética (sugestões do formulário). */
export async function listTags(userId: string): Promise<Tag[]> {
	return prisma.tag.findMany({
		where: { userId },
		select: { id: true, name: true },
		orderBy: { name: "asc" },
	});
}

/**
 * Ids das tags com esses nomes, criando as que ainda não existem. Reaproveita
 * a existente mesmo com maiúsculas diferentes ("viagem" = "Viagem").
 */
export async function resolveTagIds(
	userId: string,
	names: string[],
): Promise<string[]> {
	if (names.length === 0) return [];
	const existing = await prisma.tag.findMany({
		where: {
			userId,
			OR: names.map((name) => ({
				name: { equals: name, mode: "insensitive" as const },
			})),
		},
		select: { id: true, name: true },
	});
	const byKey = new Map(
		existing.map((tag) => [tag.name.toLocaleLowerCase("pt-BR"), tag.id]),
	);
	const ids: string[] = [];
	for (const name of names) {
		const key = name.toLocaleLowerCase("pt-BR");
		let id = byKey.get(key);
		if (!id) {
			const created = await prisma.tag.upsert({
				where: { userId_name: { userId, name } },
				create: { userId, name },
				update: {},
				select: { id: true },
			});
			id = created.id;
			byKey.set(key, id);
		}
		ids.push(id);
	}
	return ids;
}

/** Tags com quantas transações usam cada uma (tela de tags). */
export async function listTagsWithUsage(
	userId: string,
): Promise<TagWithUsage[]> {
	const rows = await prisma.tag.findMany({
		where: { userId },
		orderBy: { name: "asc" },
		select: {
			id: true,
			name: true,
			_count: { select: { transactions: { where: { skipped: false } } } },
		},
	});
	return rows.map((row) => ({
		tag: { id: row.id, name: row.name },
		transactions: row._count.transactions,
	}));
}
