import "server-only";
import { connection } from "next/server";
import { type DateKey, todayKey } from "~/shared/lib/dates";

/**
 * "Hoje" no servidor. Com Cache Components, `new Date()` precisa de um
 * contexto de request: `connection()` marca o trecho como dinâmico.
 */
export async function getRequestToday(): Promise<DateKey> {
	await connection();
	return todayKey();
}
