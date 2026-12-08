import "server-only";
import { cache } from "react";
import { getCurrentUser } from "~/features/auth/services/session-service";
import { getUserPreferences } from "~/features/settings/services/settings-service";
import { getRequestToday } from "~/shared/lib/request-today";

/**
 * O que toda tela de finanças precisa: usuário logado, "hoje" (fuso de SP) e o
 * dia em que a semana começa (Configurações). Use dentro de <Suspense>.
 */
export const getUserScope = cache(async () => {
	const user = await getCurrentUser();
	const [preferences, today] = await Promise.all([
		getUserPreferences(user.id),
		getRequestToday(),
	]);
	return {
		user,
		userId: user.id,
		today,
		weekStartsOn: preferences.weekStartsOn,
	};
});
