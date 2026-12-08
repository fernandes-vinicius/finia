"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "~/features/auth/services/session-service";
import { parseTagForm } from "~/features/tags/schemas/tag-form-schema";
import { prisma } from "~/shared/lib/prisma";
import { type ActionResult, actionError } from "~/shared/types/action-result";

const NOT_FOUND = "Não encontramos essa tag.";

/** Cria ou renomeia. Não deixa duas tags com o mesmo nome (sem diferenciar maiúsculas). */
export async function saveTagAction(
	input: Record<string, unknown>,
	id?: string,
): Promise<ActionResult> {
	const user = await getCurrentUser();
	const result = parseTagForm(input);
	if (!result.success) return { ok: false, errors: result.errors };
	const { name } = result.data;

	if (id) {
		const owned = await prisma.tag.count({ where: { id, userId: user.id } });
		if (owned === 0) return actionError(NOT_FOUND);
	}

	const duplicate = await prisma.tag.findFirst({
		where: {
			userId: user.id,
			name: { equals: name, mode: "insensitive" },
			...(id ? { id: { not: id } } : {}),
		},
		select: { id: true },
	});
	if (duplicate) return actionError("Já existe uma tag com esse nome.", "name");

	if (id) {
		await prisma.tag.update({ where: { id }, data: { name } });
	} else {
		await prisma.tag.create({ data: { userId: user.id, name } });
	}
	revalidatePath("/", "layout");
	return { ok: true };
}

/** Excluir: a tag sai das transações; as transações continuam. */
export async function deleteTagAction(id: string): Promise<ActionResult> {
	const user = await getCurrentUser();
	const { count } = await prisma.tag.deleteMany({
		where: { id, userId: user.id },
	});
	if (count === 0) return actionError(NOT_FOUND);
	revalidatePath("/", "layout");
	return { ok: true };
}
