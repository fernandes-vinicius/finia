import "server-only";
import { headers } from "next/headers";
import { auth } from "~/features/auth/lib/auth";
import type {
	ActiveSession,
	UserPreferences,
} from "~/features/settings/types/settings-types";
import { prisma } from "~/shared/lib/prisma";

const defaults: UserPreferences = {
	weekStartsOn: 1,
	limitAlerts: true,
	alertAtPercent: 80,
	weeklySummary: true,
};

/** Preferências do usuário; quem ainda não salvou nada recebe os padrões. */
export async function getUserPreferences(
	userId: string,
): Promise<UserPreferences> {
	const row = await prisma.userSettings.findUnique({ where: { userId } });
	if (!row) return defaults;
	return {
		weekStartsOn: row.weekStartsOn === 0 ? 0 : 1,
		limitAlerts: row.limitAlerts,
		alertAtPercent: row.alertAtPercent,
		weeklySummary: row.weeklySummary,
	};
}

export async function saveUserPreferences(
	userId: string,
	data: Partial<UserPreferences>,
): Promise<void> {
	await prisma.userSettings.upsert({
		where: { userId },
		create: { userId, ...defaults, ...data },
		update: data,
	});
}

/** Sessões ativas (aparelhos conectados), marcando a atual. */
export async function listActiveSessions(): Promise<ActiveSession[]> {
	const requestHeaders = await headers();
	const [sessions, current] = await Promise.all([
		auth.api.listSessions({ headers: requestHeaders }),
		auth.api.getSession({ headers: requestHeaders }),
	]);
	return sessions
		.map((session) => ({
			id: session.id,
			token: session.token,
			userAgent: session.userAgent ?? null,
			ipAddress: session.ipAddress ?? null,
			createdAt: new Date(session.createdAt).toISOString(),
			updatedAt: new Date(session.updatedAt).toISOString(),
			isCurrent: session.token === current?.session.token,
		}))
		.sort(
			(a, b) =>
				Number(b.isCurrent) - Number(a.isCurrent) ||
				b.updatedAt.localeCompare(a.updatedAt),
		);
}
