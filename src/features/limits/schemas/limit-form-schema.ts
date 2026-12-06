import { z } from "zod";
import { parseMoneyInput } from "~/shared/lib/money";

/** Valor do select de categoria que significa "todas as despesas". */
export const ALL_EXPENSES = "all";

export const alertOptions = [50, 70, 80, 90, 100] as const;

const rawSchema = z.object({
	name: z.string().trim(),
	amount: z.string(),
	period: z.enum(["weekly", "monthly"]),
	categoryId: z.string().optional().default(ALL_EXPENSES),
	alertAtPercent: z.string().optional().default("80"),
});

// Regras no transform para que todos os erros apareçam juntos.
export const limitFormSchema = rawSchema.transform((values, ctx) => {
	const issue = (path: string, message: string) =>
		ctx.addIssue({ code: "custom", path: [path], message });
	if (!values.name) issue("name", "Dê um nome ao limite");
	if (values.name.length > 60) issue("name", "Use até 60 caracteres");
	const amountCents = parseMoneyInput(values.amount);
	if (!amountCents || amountCents <= 0)
		issue("amount", "Informe um valor maior que zero");
	const alertAtPercent = Number(values.alertAtPercent);
	if (
		!Number.isInteger(alertAtPercent) ||
		alertAtPercent < 1 ||
		alertAtPercent > 100
	) {
		issue("alertAtPercent", "Escolha entre 1% e 100%");
	}
	return {
		name: values.name,
		amountCents: amountCents ?? 0,
		period: values.period,
		categoryId:
			values.categoryId === ALL_EXPENSES || !values.categoryId
				? null
				: values.categoryId,
		alertAtPercent,
	};
});

export type LimitFormValues = z.output<typeof limitFormSchema>;
export type LimitFormErrors = Partial<Record<string, string>>;

export function parseLimitForm(
	input: Record<string, unknown>,
):
	| { success: true; data: LimitFormValues }
	| { success: false; errors: LimitFormErrors } {
	const result = limitFormSchema.safeParse(input);
	if (result.success) return { success: true, data: result.data };
	const errors: LimitFormErrors = {};
	for (const issue of result.error.issues) {
		const key = String(issue.path[0] ?? "form");
		errors[key] ??= issue.message;
	}
	return { success: false, errors };
}
