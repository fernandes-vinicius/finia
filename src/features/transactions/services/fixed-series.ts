import "server-only";
import { fixedDateForMonth } from "~/features/transactions/utils/fixed-rule";
import { dateToDateKey, toMonthKey } from "~/shared/lib/dates";
import { prisma } from "~/shared/lib/prisma";

/** Id de um mês calculado de uma fixa: `fixed:<idDaOriginal>:<yyyy-MM>`. */
export const PROJECTION_ID = /^fixed:([^:]+):(\d{4}-\d{2})$/;

/** Resolve um mês calculado de fixa: a original (do usuário) e a data daquele mês. */
export async function resolveProjection(userId: string, id: string) {
	const match = PROJECTION_ID.exec(id);
	if (!match) return null;
	const origin = await prisma.transaction.findFirst({
		where: { id: match[1], userId, fixed: true },
		include: { tags: { select: { id: true } } },
	});
	if (!origin) return null;
	const originDate = dateToDateKey(origin.date);
	if (match[2] <= toMonthKey(originDate)) return null;
	return {
		origin,
		date: fixedDateForMonth(originDate, origin.fixedRule, match[2]),
	};
}
