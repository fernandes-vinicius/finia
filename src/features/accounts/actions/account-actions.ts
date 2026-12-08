"use server";

import { revalidatePath } from "next/cache";
import { parseAccountForm } from "~/features/accounts/schemas/account-form-schema";
import { parseAdjustBalanceForm } from "~/features/accounts/schemas/adjust-balance-schema";
import {
	BALANCE_ADJUSTMENT_DESCRIPTION,
	type BalanceAdjustment,
	balanceAdjustment,
} from "~/features/accounts/utils/balance-adjustment";
import { getCurrentUser } from "~/features/auth/services/session-service";
import { toAccount } from "~/features/transactions/services/transaction-mapper";
import { listUserTransactions } from "~/features/transactions/services/transaction-queries";
import { computeAccountBalance } from "~/features/transactions/utils/transaction-summary";
import { dateKeyToDate, todayKey, toMonthKey } from "~/shared/lib/dates";
import { prisma } from "~/shared/lib/prisma";
import { type ActionResult, actionError } from "~/shared/types/action-result";

const NOT_FOUND = "Não encontramos essa conta.";

export async function saveAccountAction(
	input: Record<string, unknown>,
	id?: string,
): Promise<ActionResult> {
	const user = await getCurrentUser();
	const result = parseAccountForm(input);
	if (!result.success) return { ok: false, errors: result.errors };
	if (id) {
		const { count } = await prisma.financialAccount.updateMany({
			where: { id, userId: user.id },
			data: result.data,
		});
		if (count === 0) return actionError(NOT_FOUND);
	} else {
		await prisma.financialAccount.create({
			data: { ...result.data, userId: user.id },
		});
	}
	revalidatePath("/", "layout");
	return { ok: true };
}

/** Arquivar tira a conta das listas sem apagar o histórico. */
export async function setAccountArchivedAction(
	id: string,
	archived: boolean,
): Promise<ActionResult> {
	const user = await getCurrentUser();
	if (archived) {
		const active = await prisma.financialAccount.count({
			where: { userId: user.id, archivedAt: null },
		});
		if (active <= 1)
			return actionError("Você precisa ter pelo menos uma conta.");
	}
	const { count } = await prisma.financialAccount.updateMany({
		where: { id, userId: user.id },
		data: { archivedAt: archived ? new Date() : null },
	});
	if (count === 0) return actionError(NOT_FOUND);
	revalidatePath("/", "layout");
	return { ok: true };
}

/**
 * Ajustar saldo (como no Mobills): o usuário diz quanto tem de verdade e a
 * diferença vira uma transação paga hoje, "Ajuste de saldo". O saldo é sempre
 * calculado aqui no servidor, nunca vindo do cliente.
 */
export async function adjustAccountBalanceAction(
	accountId: string,
	input: Record<string, unknown>,
): Promise<ActionResult<{ adjustment: BalanceAdjustment | null }>> {
	const user = await getCurrentUser();
	const result = parseAdjustBalanceForm(input);
	if (!result.success) return { ok: false, errors: result.errors };

	const row = await prisma.financialAccount.findFirst({
		where: { id: accountId, userId: user.id, archivedAt: null },
	});
	if (!row) return actionError(NOT_FOUND);

	const today = todayKey();
	const transactions = await listUserTransactions(user.id, toMonthKey(today));
	const currentCents = computeAccountBalance(
		toAccount(row),
		transactions,
		today,
	);
	const adjustment = balanceAdjustment(currentCents, result.data.targetCents);
	if (!adjustment) return { ok: true, data: { adjustment: null } };

	await prisma.transaction.create({
		data: {
			userId: user.id,
			type: adjustment.type,
			amountCents: adjustment.amountCents,
			date: dateKeyToDate(today),
			description: BALANCE_ADJUSTMENT_DESCRIPTION,
			paid: true,
			accountId: row.id,
		},
	});
	revalidatePath("/", "layout");
	return { ok: true, data: { adjustment } };
}
