import { z } from "zod";
import { parseSignedMoneyInput } from "~/shared/lib/money";

export const adjustBalanceSchema = z
	.object({ balance: z.string().optional().default("") })
	.transform((values, ctx) => {
		// A máscara mostra zero como campo vazio (placeholder "0,00").
		const raw = values.balance.trim();
		const cents = raw === "" || raw === "-" ? 0 : parseSignedMoneyInput(raw);
		if (cents === null)
			ctx.addIssue({
				code: "custom",
				path: ["balance"],
				message: "Digite quanto tem na conta, como 1.500,00",
			});
		return { targetCents: cents ?? 0 };
	});

export type AdjustBalanceErrors = Partial<Record<string, string>>;

export function parseAdjustBalanceForm(
	input: Record<string, unknown>,
):
	| { success: true; data: { targetCents: number } }
	| { success: false; errors: AdjustBalanceErrors } {
	const result = adjustBalanceSchema.safeParse(input);
	if (result.success) return { success: true, data: result.data };
	const errors: AdjustBalanceErrors = {};
	for (const issue of result.error.issues) {
		errors[String(issue.path[0] ?? "form")] ??= issue.message;
	}
	return { success: false, errors };
}
