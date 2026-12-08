"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "~/features/auth/services/session-service";
import { parseLimitForm } from "~/features/limits/schemas/limit-form-schema";
import { prisma } from "~/shared/lib/prisma";
import { type ActionResult, actionError } from "~/shared/types/action-result";

const NOT_FOUND = "Não encontramos esse limite.";

export async function saveLimitAction(
	input: Record<string, unknown>,
	id?: string,
): Promise<ActionResult> {
	const user = await getCurrentUser();
	const result = parseLimitForm(input);
	if (!result.success) return { ok: false, errors: result.errors };
	const { categoryId } = result.data;
	if (
		categoryId &&
		(await prisma.category.count({
			where: { id: categoryId, userId: user.id },
		})) === 0
	) {
		return actionError("Escolha uma categoria da lista.", "categoryId");
	}
	if (id) {
		const { count } = await prisma.spendingLimit.updateMany({
			where: { id, userId: user.id },
			data: result.data,
		});
		if (count === 0) return actionError(NOT_FOUND);
	} else {
		await prisma.spendingLimit.create({
			data: { ...result.data, userId: user.id },
		});
	}
	revalidatePath("/", "layout");
	return { ok: true };
}

export async function deleteLimitAction(id: string): Promise<ActionResult> {
	const user = await getCurrentUser();
	const { count } = await prisma.spendingLimit.deleteMany({
		where: { id, userId: user.id },
	});
	if (count === 0) return actionError(NOT_FOUND);
	revalidatePath("/", "layout");
	return { ok: true };
}
