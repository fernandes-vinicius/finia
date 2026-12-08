import "server-only";
import { randomUUID } from "node:crypto";
import type { TransactionFormValues } from "~/features/transactions/schemas/transaction-form-schema";
import {
	PROJECTION_ID,
	resolveProjection,
} from "~/features/transactions/services/fixed-series";
import type { EditScope } from "~/features/transactions/utils/edit-scopes";
import { fixedSplitUntil } from "~/features/transactions/utils/edit-scopes";
import { fixedDateForMonth } from "~/features/transactions/utils/fixed-rule";
import type {
	Prisma,
	Transaction as TransactionRow,
} from "~/generated/prisma/client";
import {
	addDays,
	type DateKey,
	dateKeyToDate,
	dateToDateKey,
	daysBetween,
	toMonthKey,
} from "~/shared/lib/dates";
import { prisma } from "~/shared/lib/prisma";

/** O que está sendo editado: transação comum, parcela de uma série ou mês de uma fixa. */
type Target =
	| { kind: "plain"; row: TransactionRow }
	| { kind: "installment"; row: TransactionRow }
	/** `row` nulo = mês calculado (ainda não gravado); `date` = data deste mês. */
	| {
			kind: "fixed";
			origin: TransactionRow;
			row: TransactionRow | null;
			date: DateKey;
	  };

export async function findEditTarget(
	userId: string,
	id: string,
): Promise<Target | null> {
	if (PROJECTION_ID.test(id)) {
		const projection = await resolveProjection(userId, id);
		if (!projection) return null;
		return {
			kind: "fixed",
			origin: projection.origin,
			row: null,
			date: projection.date,
		};
	}
	const row = await prisma.transaction.findFirst({ where: { id, userId } });
	if (!row) return null;
	const date = dateToDateKey(row.date);
	if (row.fixed && !row.fixedOriginId)
		return { kind: "fixed", origin: row, row, date };
	if (row.fixedOriginId) {
		const origin = await prisma.transaction.findFirst({
			where: { id: row.fixedOriginId, userId, fixed: true },
		});
		if (origin) return { kind: "fixed", origin, row, date };
	}
	if (row.seriesId) return { kind: "installment", row };
	return { kind: "plain", row };
}

type EditInput = {
	userId: string;
	data: TransactionFormValues;
	tagIds: string[];
	scope: EditScope;
};

/** Campos que valem para a série toda (sem data e sem pago, que são de cada mês/parcela). */
function sharedFields(data: TransactionFormValues) {
	return {
		type: data.type,
		amountCents: data.amountCents,
		description: data.description,
		ignored: data.ignored,
		note: data.note,
		categoryId: data.categoryId,
		accountId: data.accountId,
		toAccountId: data.toAccountId,
	};
}

/**
 * Parcelas: "esta e as próximas" / "todas" aplicam os dados a cada parcela
 * do alcance. Se a data mudou, as outras andam o mesmo número de dias.
 */
export async function editInstallments(
	row: TransactionRow,
	{ userId, data, tagIds, scope }: EditInput,
) {
	const tags = { set: tagIds.map((id) => ({ id })) };
	const fields = sharedFields(data);
	const delta = daysBetween(dateToDateKey(row.date), data.date);
	const current = prisma.transaction.update({
		where: { id: row.id },
		data: {
			...fields,
			paid: data.paid,
			date: dateKeyToDate(data.date),
			...(scope === "one"
				? { fixed: data.fixed, fixedRule: data.fixedRule }
				: {}),
			tags,
		},
	});
	if (scope === "one" || !row.seriesId) {
		await current;
		return;
	}
	const others = await prisma.transaction.findMany({
		where: {
			userId,
			seriesId: row.seriesId,
			id: { not: row.id },
			...(scope === "following"
				? { installmentCurrent: { gt: row.installmentCurrent ?? 0 } }
				: {}),
		},
		select: { id: true, date: true },
	});
	await prisma.$transaction([
		current,
		...others.map((other) =>
			prisma.transaction.update({
				where: { id: other.id },
				data: {
					...fields,
					tags,
					...(delta
						? {
								date: dateKeyToDate(addDays(dateToDateKey(other.date), delta)),
							}
						: {}),
				},
			}),
		),
	]);
}

/**
 * Fixas, como no Mobills:
 * - só esta: grava só este mês, fora da fixa (a original vira um mês pulado);
 * - esta e as próximas: encerra a fixa antiga antes deste mês e começa uma
 *   nova a partir dele com os dados novos (meses já gravados depois dele vão junto);
 * - todas: muda a original e todos os meses gravados (o pago de cada mês fica);
 * - desligar "fixa" com "esta e as próximas": para de repetir a partir daqui.
 */
export async function editFixed(
	target: Extract<Target, { kind: "fixed" }>,
	input: EditInput,
) {
	const { origin, row, date } = target;
	const { userId, data, tagIds } = input;
	const isOrigin = row?.id === origin.id;
	const connect = tagIds.map((id) => ({ id }));
	const fields = sharedFields(data);
	const thisMonth = {
		...fields,
		paid: data.paid,
		date: dateKeyToDate(data.date),
	};
	const scope =
		!data.fixed && input.scope === "all" ? "following" : input.scope;

	if (scope === "one") {
		const single = {
			...thisMonth,
			fixed: false,
			fixedRule: null,
			fixedOriginId: origin.id,
		};
		if (row && !isOrigin) {
			await prisma.transaction.update({
				where: { id: row.id },
				data: { ...single, tags: { set: connect } },
			});
		} else if (row) {
			// A original guia os outros meses: ela vira um mês pulado e este mês ganha uma cópia.
			await prisma.$transaction([
				prisma.transaction.update({
					where: { id: origin.id },
					data: { skipped: true },
				}),
				prisma.transaction.create({
					data: { ...single, userId, tags: { connect } },
				}),
			]);
		} else {
			await prisma.transaction.create({
				data: { ...single, userId, tags: { connect } },
			});
		}
		return;
	}

	const originDate = dateToDateKey(origin.date);
	const laterRows = (from: DateKey) =>
		prisma.transaction.findMany({
			where: {
				userId,
				fixedOriginId: origin.id,
				date: { gte: dateKeyToDate(from) },
				...(row ? { id: { not: row.id } } : {}),
			},
			select: { id: true, date: true, paid: true, skipped: true },
		});

	// Parar de repetir a partir deste mês.
	if (!data.fixed) {
		const later = await laterRows(date);
		const kept = later.filter((r) => r.paid && !r.skipped).map((r) => r.id);
		const dropped = later.filter((r) => !kept.includes(r.id)).map((r) => r.id);
		const plain = {
			...thisMonth,
			fixed: false,
			fixedRule: null,
			fixedUntil: null,
			fixedOriginId: null,
		};
		const ops: Prisma.PrismaPromise<unknown>[] = [
			prisma.transaction.deleteMany({ where: { id: { in: dropped } } }),
			// Meses já pagos ficam, como transações comuns.
			prisma.transaction.updateMany({
				where: { id: { in: kept } },
				data: { fixedOriginId: null },
			}),
		];
		if (isOrigin) {
			ops.push(
				prisma.transaction.update({
					where: { id: origin.id },
					data: { ...plain, skipped: false, tags: { set: connect } },
				}),
			);
		} else {
			ops.push(
				prisma.transaction.update({
					where: { id: origin.id },
					data: {
						fixedUntil: dateKeyToDate(
							fixedSplitUntil(originDate, origin.fixedRule, date),
						),
					},
				}),
				row
					? prisma.transaction.update({
							where: { id: row.id },
							data: { ...plain, tags: { set: connect } },
						})
					: prisma.transaction.create({
							data: { ...plain, userId, tags: { connect } },
						}),
			);
		}
		await prisma.$transaction(ops);
		return;
	}

	// Esta e as próximas (fora da original): divide a fixa neste mês.
	if (scope === "following" && !isOrigin) {
		const later = await laterRows(date);
		const newOriginId = row?.id ?? randomUUID();
		const rule = data.fixedRule;
		const moved = data.date !== date || rule !== origin.fixedRule;
		const newOrigin = {
			...thisMonth,
			fixed: true,
			fixedRule: rule,
			fixedUntil: origin.fixedUntil,
			fixedOriginId: null,
			skipped: false,
		};
		await prisma.$transaction([
			prisma.transaction.update({
				where: { id: origin.id },
				data: {
					fixedUntil: dateKeyToDate(
						fixedSplitUntil(originDate, origin.fixedRule, date),
					),
				},
			}),
			row
				? prisma.transaction.update({
						where: { id: row.id },
						data: { ...newOrigin, tags: { set: connect } },
					})
				: prisma.transaction.create({
						data: { ...newOrigin, id: newOriginId, userId, tags: { connect } },
					}),
			...later.map((other) =>
				prisma.transaction.update({
					where: { id: other.id },
					data: {
						...fields,
						fixedOriginId: newOriginId,
						tags: { set: connect },
						...(moved
							? {
									date: dateKeyToDate(
										fixedDateForMonth(
											data.date,
											rule,
											toMonthKey(dateToDateKey(other.date)),
										),
									),
								}
							: {}),
					},
				}),
			),
		]);
		return;
	}

	// Todas (ou "esta e as próximas" a partir da original): muda a original e os meses gravados.
	const rule = data.fixedRule;
	const ruleChanged = rule !== origin.fixedRule;
	// Mudou o dia (ou a regra): a original vai para o mesmo dia no mês dela.
	const newOriginDate = isOrigin
		? data.date
		: data.date !== date || ruleChanged
			? fixedDateForMonth(data.date, rule, toMonthKey(originDate))
			: originDate;
	const moved = newOriginDate !== originDate || ruleChanged;
	const recorded = await laterRows(originDate);
	const ops: Prisma.PrismaPromise<unknown>[] = [
		prisma.transaction.update({
			where: { id: origin.id },
			data: {
				...fields,
				fixed: true,
				fixedRule: rule,
				date: dateKeyToDate(newOriginDate),
				...(isOrigin ? { paid: data.paid } : {}),
				tags: { set: connect },
			},
		}),
		...recorded.map((other) =>
			prisma.transaction.update({
				where: { id: other.id },
				data: {
					...fields,
					tags: { set: connect },
					...(moved
						? {
								date: dateKeyToDate(
									fixedDateForMonth(
										newOriginDate,
										rule,
										toMonthKey(dateToDateKey(other.date)),
									),
								),
							}
						: {}),
				},
			}),
		),
	];
	if (row && !isOrigin) {
		ops.push(
			prisma.transaction.update({
				where: { id: row.id },
				data: { ...thisMonth, tags: { set: connect } },
			}),
		);
	} else if (!row && data.paid) {
		// Mês calculado marcado como pago: grava este mês.
		ops.push(
			prisma.transaction.create({
				data: {
					...thisMonth,
					fixed: false,
					fixedOriginId: origin.id,
					userId,
					tags: { connect },
				},
			}),
		);
	}
	await prisma.$transaction(ops);
}
