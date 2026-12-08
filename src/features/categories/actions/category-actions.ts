"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "~/features/auth/services/session-service";
import { parseCategoryForm } from "~/features/categories/schemas/category-form-schema";
import { prisma } from "~/shared/lib/prisma";
import { type ActionResult, actionError } from "~/shared/types/action-result";

const NOT_FOUND = "Não encontramos essa categoria.";

/** Cria ou edita. O tipo (despesa/receita) não muda na edição: as transações dependem dele. */
export async function saveCategoryAction(
	input: Record<string, unknown>,
	id?: string,
): Promise<ActionResult> {
	const user = await getCurrentUser();
	const result = parseCategoryForm(input);
	if (!result.success) return { ok: false, errors: result.errors };
	const { name, kind, icon } = result.data;

	const current = id
		? await prisma.category.findFirst({ where: { id, userId: user.id } })
		: null;
	if (id && !current) return actionError(NOT_FOUND);
	const finalKind = current?.kind ?? kind;

	const duplicate = await prisma.category.findFirst({
		where: {
			userId: user.id,
			kind: finalKind,
			name: { equals: name, mode: "insensitive" },
			...(id ? { id: { not: id } } : {}),
		},
	});
	if (duplicate)
		return actionError("Já existe uma categoria com esse nome.", "name");

	if (current) {
		await prisma.category.update({
			where: { id: current.id },
			data: { name, icon },
		});
	} else {
		await prisma.category.create({
			data: { userId: user.id, name, kind, icon, color: "chart-1" },
		});
	}
	revalidatePath("/", "layout");
	return { ok: true };
}

/** Excluir: transações ficam "sem categoria"; limites dessa categoria são excluídos. */
export async function deleteCategoryAction(id: string): Promise<ActionResult> {
	const user = await getCurrentUser();
	const { count } = await prisma.category.deleteMany({
		where: { id, userId: user.id },
	});
	if (count === 0) return actionError(NOT_FOUND);
	revalidatePath("/", "layout");
	return { ok: true };
}
