import { z } from "zod";
import { parseMoneyInput } from "~/shared/lib/money";

export const accountTypes = [
	"wallet",
	"checking",
	"savings",
	"investment",
] as const;

// Regras no transform para que todos os erros apareçam juntos.
export const accountFormSchema = z
	.object({
		name: z.string().trim(),
		type: z.enum(accountTypes),
		initialBalance: z.string().optional().default(""),
	})
	.transform((values, ctx) => {
		const issue = (path: string, message: string) =>
			ctx.addIssue({ code: "custom", path: [path], message });
		if (!values.name) issue("name", "Dê um nome à conta");
		if (values.name.length > 40) issue("name", "Use até 40 caracteres");
		const raw = values.initialBalance.trim();
		const negative = raw.startsWith("-");
		const cents =
			raw === "" ? 0 : parseMoneyInput(negative ? raw.slice(1) : raw);
		if (cents === null)
			issue("initialBalance", "Digite um valor, como 1.500,00");
		return {
			name: values.name,
			type: values.type,
			initialBalanceCents: (cents ?? 0) * (negative ? -1 : 1),
		};
	});

export type AccountFormValues = z.output<typeof accountFormSchema>;
export type AccountFormErrors = Partial<Record<string, string>>;

export function parseAccountForm(
	input: Record<string, unknown>,
):
	| { success: true; data: AccountFormValues }
	| { success: false; errors: AccountFormErrors } {
	const result = accountFormSchema.safeParse(input);
	if (result.success) return { success: true, data: result.data };
	const errors: AccountFormErrors = {};
	for (const issue of result.error.issues) {
		const key = String(issue.path[0] ?? "form");
		errors[key] ??= issue.message;
	}
	return { success: false, errors };
}
