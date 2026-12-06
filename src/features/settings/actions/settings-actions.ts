"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "~/features/auth/services/session-service";
import {
	parseAlertSettings,
	parsePreferences,
} from "~/features/settings/schemas/settings-schemas";
import { saveUserPreferences } from "~/features/settings/services/settings-service";
import type { ActionResult } from "~/features/settings/types/settings-types";

/** Salva o início da semana. Recebe dados crus e valida no servidor. */
export async function savePreferencesAction(
	input: Record<string, unknown>,
): Promise<ActionResult> {
	const user = await getCurrentUser();
	const result = parsePreferences(input);
	if (!result.success) return { ok: false, errors: result.errors };
	await saveUserPreferences(user.id, result.data);
	revalidatePath("/", "layout");
	return { ok: true };
}

/** Salva os avisos de limites e o resumo semanal. */
export async function saveAlertSettingsAction(
	input: Record<string, unknown>,
): Promise<ActionResult> {
	const user = await getCurrentUser();
	const result = parseAlertSettings(input);
	if (!result.success) return { ok: false, errors: result.errors };
	await saveUserPreferences(user.id, result.data);
	revalidatePath("/configuracoes");
	return { ok: true };
}
