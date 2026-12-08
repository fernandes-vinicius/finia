"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "~/features/auth/services/session-service";
import { resolveTagIds } from "~/features/tags/services/tag-service";
import { parseSettleTransactionForm } from "~/features/transactions/schemas/settle-transaction-schema";
import { parseTransactionForm } from "~/features/transactions/schemas/transaction-form-schema";
import {
	type DeleteScope,
	deleteScopeValues,
} from "~/features/transactions/utils/delete-scopes";
import { fixedDateForMonth } from "~/features/transactions/utils/fixed-rule";
import type { Transaction as TransactionRow } from "~/generated/prisma/client";
import {
	addDays,
	addInterval,
	dateKeyToDate,
	dateToDateKey,
	toMonthKey,
} from "~/shared/lib/dates";
import { prisma } from "~/shared/lib/prisma";
import { type ActionResult, actionError } from "~/shared/types/action-result";

const NOT_FOUND = "Não encontramos essa transação.";

/** Id de um mês calculado de uma fixa: `fixed:<idDaOriginal>:<yyyy-MM>`. */
const PROJECTION_ID = /^fixed:([^:]+):(\d{4}-\d{2})$/;

/** Resolve um mês calculado de fixa: a original (do usuário) e a data daquele mês. */
async function resolveProjection(userId: string, id: string) {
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

/** Confere se conta(s) e categoria pertencem ao usuário (nunca confiar no id vindo do cliente). */
async function ownsReferences(
	userId: string,
	ids: {
		accountId: string;
		toAccountId: string | null;
		categoryId: string | null;
	},
): Promise<string | null> {
	const accountIds = [ids.accountId, ids.toAccountId].filter(
		(id): id is string => Boolean(id),
	);
	const [accounts, category] = await Promise.all([
		prisma.financialAccount.count({
			where: { userId, id: { in: accountIds } },
		}),
		ids.categoryId
			? prisma.category.count({ where: { userId, id: ids.categoryId } })
			: Promise.resolve(1),
	]);
	if (accounts !== accountIds.length) return "accountId";
	if (category !== 1) return "categoryId";
	return null;
}

/**
 * Cria ou edita uma transação. Criação com "repetir" gera uma parcela por
 * intervalo (mesma série); na edição, só a transação aberta muda.
 */
export async function saveTransactionAction(
	input: Record<string, unknown>,
	id?: string,
): Promise<ActionResult<{ created: number }>> {
	const user = await getCurrentUser();
	const result = parseTransactionForm(input);
	if (!result.success) return { ok: false, errors: result.errors };
	const data = result.data;

	const badField = await ownsReferences(user.id, data);
	if (badField) return actionError("Escolha uma opção da lista.", badField);
	const tagIds = await resolveTagIds(user.id, data.tagNames);
	const tags = tagIds.map((tagId) => ({ id: tagId }));

	const base = {
		type: data.type,
		amountCents: data.amountCents,
		description: data.description,
		paid: data.paid,
		ignored: data.ignored,
		fixed: data.fixed,
		fixedRule: data.fixedRule,
		note: data.note,
		categoryId: data.categoryId,
		accountId: data.accountId,
		toAccountId: data.toAccountId,
	};

	// Editar um mês calculado de fixa: grava só aquele mês, ligado à original.
	if (id && PROJECTION_ID.test(id)) {
		const projection = await resolveProjection(user.id, id);
		if (!projection) return actionError(NOT_FOUND);
		await prisma.transaction.create({
			data: {
				...base,
				fixed: false,
				fixedRule: null,
				userId: user.id,
				date: dateKeyToDate(data.date),
				fixedOriginId: projection.origin.id,
				tags: { connect: tags },
			},
		});
		revalidatePath("/", "layout");
		return { ok: true, data: { created: 1 } };
	}

	if (id) {
		const owned = await prisma.transaction.count({
			where: { id, userId: user.id },
		});
		if (owned === 0) return actionError(NOT_FOUND);
		await prisma.transaction.update({
			where: { id },
			data: { ...base, date: dateKeyToDate(data.date), tags: { set: tags } },
		});
		revalidatePath("/", "layout");
		return { ok: true, data: { created: 0 } };
	}

	const times = data.repeat?.times ?? 1;
	const seriesId = times > 1 ? randomUUID() : null;
	// Uma criação por parcela (createMany não liga as tags).
	await prisma.$transaction(
		Array.from({ length: times }, (_, index) =>
			prisma.transaction.create({
				data: {
					...base,
					userId: user.id,
					date: dateKeyToDate(
						data.repeat
							? addInterval(data.date, data.repeat.unit, index)
							: data.date,
					),
					// Parcelas futuras nascem pendentes.
					paid: index === 0 ? data.paid : false,
					seriesId,
					installmentCurrent: seriesId ? index + 1 : null,
					installmentTotal: seriesId ? times : null,
					tags: { connect: tags },
				},
				select: { id: true },
			}),
		),
	);
	revalidatePath("/", "layout");
	return { ok: true, data: { created: times } };
}

export async function toggleTransactionPaidAction(
	id: string,
): Promise<ActionResult<{ paid: boolean }>> {
	const user = await getCurrentUser();
	// Pagar um mês calculado de fixa: grava aquele mês como pago.
	if (PROJECTION_ID.test(id)) {
		const projection = await resolveProjection(user.id, id);
		if (!projection) return actionError(NOT_FOUND);
		const { origin } = projection;
		await prisma.transaction.create({
			data: {
				userId: user.id,
				type: origin.type,
				amountCents: origin.amountCents,
				description: origin.description,
				paid: true,
				ignored: origin.ignored,
				fixed: false,
				note: origin.note,
				categoryId: origin.categoryId,
				accountId: origin.accountId,
				toAccountId: origin.toAccountId,
				date: dateKeyToDate(projection.date),
				fixedOriginId: origin.id,
				tags: { connect: origin.tags },
			},
		});
		revalidatePath("/", "layout");
		return { ok: true, data: { paid: true } };
	}
	const current = await prisma.transaction.findFirst({
		where: { id, userId: user.id },
		select: { paid: true },
	});
	if (!current) return actionError(NOT_FOUND);
	await prisma.transaction.update({
		where: { id },
		data: { paid: !current.paid },
	});
	revalidatePath("/", "layout");
	return { ok: true, data: { paid: !current.paid } };
}

/**
 * Efetivar (pagar/receber), como no Mobills: grava como paga com o valor que
 * foi de fato pago (pode ser parcial), a data e a conta escolhidas. Num mês
 * calculado de fixa, grava aquele mês ligado à original.
 */
export async function settleTransactionAction(
	id: string,
	input: Record<string, unknown>,
): Promise<ActionResult> {
	const user = await getCurrentUser();
	const result = parseSettleTransactionForm(input);
	if (!result.success) return { ok: false, errors: result.errors };
	const { amountCents, date, accountId } = result.data;

	if (accountId) {
		const owns = await prisma.financialAccount.count({
			where: { id: accountId, userId: user.id },
		});
		if (owns !== 1)
			return actionError("Escolha uma conta da lista.", "accountId");
	}

	if (PROJECTION_ID.test(id)) {
		const projection = await resolveProjection(user.id, id);
		if (!projection) return actionError(NOT_FOUND);
		const { origin } = projection;
		await prisma.transaction.create({
			data: {
				userId: user.id,
				type: origin.type,
				amountCents,
				description: origin.description,
				paid: true,
				ignored: origin.ignored,
				fixed: false,
				note: origin.note,
				categoryId: origin.categoryId,
				accountId:
					origin.type === "transfer"
						? origin.accountId
						: (accountId ?? origin.accountId),
				toAccountId: origin.toAccountId,
				date: dateKeyToDate(date),
				fixedOriginId: origin.id,
				tags: { connect: origin.tags },
			},
		});
		revalidatePath("/", "layout");
		return { ok: true };
	}

	const row = await prisma.transaction.findFirst({
		where: { id, userId: user.id },
		select: { type: true },
	});
	if (!row) return actionError(NOT_FOUND);
	await prisma.transaction.update({
		where: { id },
		data: {
			paid: true,
			amountCents,
			date: dateKeyToDate(date),
			...(accountId && row.type !== "transfer" ? { accountId } : {}),
		},
	});
	revalidatePath("/", "layout");
	return { ok: true };
}

/**
 * Exclui com alcance, como no Mobills:
 * - comum: apaga;
 * - parcela: só esta / esta e as próximas / todas da série;
 * - fixa (original, mês calculado ou mês gravado): só este mês (fica marcado
 *   como pulado), deste mês em diante (encerra a fixa) ou a fixa inteira.
 */
export async function deleteTransactionAction(
	id: string,
	scope: DeleteScope = "one",
): Promise<ActionResult> {
	const user = await getCurrentUser();
	if (!deleteScopeValues.includes(scope)) return actionError(NOT_FOUND);
	const done = (): ActionResult => {
		revalidatePath("/", "layout");
		return { ok: true };
	};

	// Descobre a fixa (se houver) e a data deste lançamento.
	let row: TransactionRow | null = null;
	let origin: TransactionRow | null = null;
	let date: string;
	if (PROJECTION_ID.test(id)) {
		const projection = await resolveProjection(user.id, id);
		if (!projection) return actionError(NOT_FOUND);
		origin = projection.origin;
		date = projection.date;
	} else {
		row = await prisma.transaction.findFirst({
			where: { id, userId: user.id },
		});
		if (!row) return actionError(NOT_FOUND);
		date = dateToDateKey(row.date);
		if (row.fixed) origin = row;
		else if (row.fixedOriginId)
			origin = await prisma.transaction.findFirst({
				where: { id: row.fixedOriginId, userId: user.id, fixed: true },
			});
	}

	if (origin) {
		const isOrigin = row?.id === origin.id;
		if (scope === "all" || (scope === "following" && isOrigin)) {
			await prisma.transaction.deleteMany({
				where: {
					userId: user.id,
					OR: [{ id: origin.id }, { fixedOriginId: origin.id }],
				},
			});
			return done();
		}
		if (scope === "following") {
			await prisma.$transaction([
				prisma.transaction.update({
					where: { id: origin.id },
					data: { fixedUntil: dateKeyToDate(addDays(date, -1)) },
				}),
				prisma.transaction.deleteMany({
					where: {
						userId: user.id,
						fixedOriginId: origin.id,
						date: { gte: dateKeyToDate(date) },
					},
				}),
			]);
			return done();
		}
		// Só este mês: marca como pulado (um mês calculado vira um registro pulado).
		if (row) {
			await prisma.transaction.update({
				where: { id: row.id },
				data: { skipped: true },
			});
		} else {
			await prisma.transaction.create({
				data: {
					userId: user.id,
					type: origin.type,
					amountCents: origin.amountCents,
					description: origin.description,
					paid: false,
					categoryId: origin.categoryId,
					accountId: origin.accountId,
					toAccountId: origin.toAccountId,
					date: dateKeyToDate(date),
					fixedOriginId: origin.id,
					skipped: true,
				},
			});
		}
		return done();
	}

	if (row?.seriesId && scope !== "one") {
		await prisma.transaction.deleteMany({
			where: {
				userId: user.id,
				seriesId: row.seriesId,
				...(scope === "following" ? { date: { gte: row.date } } : {}),
			},
		});
		return done();
	}

	await prisma.transaction.deleteMany({ where: { id, userId: user.id } });
	return done();
}
