import { z } from "zod";
import type { DateKey } from "~/shared/lib/dates";
import { parseMoneyInput } from "~/shared/lib/money";

/**
 * "Efetivar" (pagar/receber) como no Mobills: confirma o valor de fato pago
 * (pode ser só uma parte), a data e a conta.
 */
export const settleTransactionSchema = z
	.object({
		amount: z.string().optional().default(""),
		date: z.string().optional().default(""),
		accountId: z.string().optional().default(""),
	})
	.transform((values, ctx) => {
		const amountCents = parseMoneyInput(values.amount);
		if (!amountCents || amountCents <= 0)
			ctx.addIssue({
				code: "custom",
				path: ["amount"],
				message: "Informe um valor maior que zero",
			});
		if (!z.iso.date().safeParse(values.date).success)
			ctx.addIssue({
				code: "custom",
				path: ["date"],
				message: "Escolha uma data",
			});
		return {
			amountCents: amountCents ?? 0,
			date: values.date as DateKey,
			accountId: values.accountId || null,
		};
	});

export type SettleTransactionData = z.output<typeof settleTransactionSchema>;
export type SettleTransactionErrors = Partial<Record<string, string>>;

export function parseSettleTransactionForm(
	input: Record<string, unknown>,
):
	| { success: true; data: SettleTransactionData }
	| { success: false; errors: SettleTransactionErrors } {
	const result = settleTransactionSchema.safeParse(input);
	if (result.success) return { success: true, data: result.data };
	const errors: SettleTransactionErrors = {};
	for (const issue of result.error.issues) {
		errors[String(issue.path[0] ?? "form")] ??= issue.message;
	}
	return { success: false, errors };
}
