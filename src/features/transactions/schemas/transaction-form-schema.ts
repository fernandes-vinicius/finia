import { z } from "zod";
import { parseTagNames } from "~/features/tags/utils/tag-names";
import {
	isFixedRuleValidFor,
	parseFixedRule,
} from "~/features/transactions/utils/fixed-rule";
import { parseMoneyInput } from "~/shared/lib/money";

/**
 * Schema do formulário de transação. Recebe os valores crus do FormData
 * (strings, "on" dos switches) e devolve o formato do domínio.
 */

const checkbox = z
	.union([z.literal("on"), z.literal("true"), z.literal("")])
	.optional()
	.transform((value) => value === "on" || value === "true");

/** Intervalo da repetição (como no Mobills). */
export const repeatUnits = ["days", "weeks", "months", "years"] as const;
export type RepeatUnit = (typeof repeatUnits)[number];

export const transactionFormSchema = z
	.object({
		type: z.enum(["expense", "income", "transfer"]),
		amount: z.string(),
		paid: checkbox,
		date: z.string(),
		description: z.string().trim(),
		categoryId: z.string().optional().default(""),
		accountId: z.string().optional().default(""),
		toAccountId: z.string().optional().default(""),
		note: z
			.string()
			.trim()
			.max(500, "Use até 500 caracteres")
			.optional()
			.default(""),
		fixed: checkbox,
		fixedRule: z.string().optional().default("day"),
		repeat: checkbox,
		repeatTimes: z.string().optional().default(""),
		repeatUnit: z.string().optional().default("months"),
		ignored: checkbox,
		/** Nomes das tags em JSON (campo escondido do formulário). */
		tags: z.string().optional().default(""),
	})
	// Regras de negócio no transform para que todos os erros apareçam juntos
	// (checks de campo interrompem as validações seguintes do objeto).
	.transform((values, ctx) => {
		const issue = (path: string, message: string) =>
			ctx.addIssue({ code: "custom", path: [path], message });
		if (!z.iso.date().safeParse(values.date).success)
			issue("date", "Escolha uma data");
		if (!values.description) issue("description", "Descreva a transação");
		if (values.description.length > 120)
			issue("description", "Use até 120 caracteres");
		if (values.note.length > 500) issue("note", "Use até 500 caracteres");
		if (!values.accountId) issue("accountId", "Escolha uma conta");
		const amountCents = parseMoneyInput(values.amount);
		if (!amountCents || amountCents <= 0) {
			ctx.addIssue({
				code: "custom",
				path: ["amount"],
				message: "Informe um valor maior que zero",
			});
		}
		const isTransfer = values.type === "transfer";
		if (!isTransfer && !values.categoryId) {
			ctx.addIssue({
				code: "custom",
				path: ["categoryId"],
				message: "Escolha uma categoria",
			});
		}
		if (isTransfer && !values.toAccountId) {
			ctx.addIssue({
				code: "custom",
				path: ["toAccountId"],
				message: "Escolha a conta de destino",
			});
		}
		if (
			isTransfer &&
			values.toAccountId &&
			values.toAccountId === values.accountId
		) {
			ctx.addIssue({
				code: "custom",
				path: ["toAccountId"],
				message: "Escolha uma conta diferente da de origem",
			});
		}
		// A regra da fixa precisa bater com a data escolhida (ex.: "última quarta" só numa última quarta).
		const fixedRule = values.fixed && !isTransfer ? values.fixedRule : "day";
		if (
			fixedRule !== "day" &&
			(!parseFixedRule(fixedRule) ||
				!isFixedRuleValidFor(fixedRule, values.date))
		) {
			issue("fixedRule", "Escolha como ela se repete");
		}
		// Fixa já se repete todo mês: nesse caso a repetição é ignorada.
		const repeats = values.repeat && !values.fixed;
		const repeatTimes = repeats ? Number(values.repeatTimes) : null;
		const repeatUnit = values.repeatUnit as RepeatUnit;
		if (repeats && !repeatUnits.includes(repeatUnit)) {
			issue("repeatUnit", "Escolha de quanto em quanto tempo");
		}
		if (
			repeatTimes !== null &&
			(!Number.isInteger(repeatTimes) || repeatTimes < 2 || repeatTimes > 120)
		) {
			ctx.addIssue({
				code: "custom",
				path: ["repeatTimes"],
				message: "Repita de 2 a 120 vezes",
			});
		}
		return {
			type: values.type,
			amountCents: amountCents ?? 0,
			paid: values.paid,
			date: values.date,
			description: values.description,
			categoryId: isTransfer ? null : values.categoryId,
			accountId: values.accountId,
			toAccountId: isTransfer ? values.toAccountId : null,
			note: values.note || null,
			fixed: values.fixed && !isTransfer,
			fixedRule: fixedRule === "day" ? null : fixedRule,
			repeat:
				repeatTimes === null ? null : { times: repeatTimes, unit: repeatUnit },
			ignored: values.ignored,
			tagNames: parseTagNames(values.tags),
		};
	});

export type TransactionFormValues = z.output<typeof transactionFormSchema>;
export type TransactionFormErrors = Partial<Record<string, string>>;

type ParseResult =
	| { success: true; data: TransactionFormValues }
	| { success: false; errors: TransactionFormErrors };

export function parseTransactionForm(
	input: Record<string, unknown>,
): ParseResult {
	const result = transactionFormSchema.safeParse(input);
	if (result.success) return { success: true, data: result.data };
	const errors: TransactionFormErrors = {};
	for (const issue of result.error.issues) {
		const key = String(issue.path[0] ?? "form");
		errors[key] ??= issue.message;
	}
	return { success: false, errors };
}

/** FormData → objeto simples para o schema. */
export function formDataToObject(formData: FormData): Record<string, unknown> {
	return Object.fromEntries(formData.entries());
}
