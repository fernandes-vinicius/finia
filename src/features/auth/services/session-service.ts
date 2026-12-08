import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "~/features/auth/lib/auth";
import { ensureUserDefaults } from "~/features/auth/services/user-defaults";
import type { SessionUser } from "~/shared/types/session-user";

/** Sessão atual ou null. Use dentro de <Suspense> (lê headers da requisição). */
export const getOptionalUser = cache(async (): Promise<SessionUser | null> => {
	const session = await auth.api.getSession({ headers: await headers() });
	if (!session) return null;
	return {
		id: session.user.id,
		name: session.user.name,
		email: session.user.email,
	};
});

/**
 * Usuário logado (DAL). Segunda camada de proteção, depois do `proxy.ts`
 * (que só olha o cookie): sem sessão válida, manda para /entrar.
 */
export async function getCurrentUser(): Promise<SessionUser> {
	const user = await getOptionalUser();
	if (!user) redirect("/entrar");
	await ensureDefaultsOnce(user.id);
	return user;
}

/** Contas criadas antes das categorias padrão recebem o básico na primeira visita. */
const ensureDefaultsOnce = cache(async (userId: string) => {
	await ensureUserDefaults(userId);
});
