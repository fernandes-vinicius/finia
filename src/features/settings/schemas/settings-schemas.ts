import { z } from "zod";
import { PASSWORD_MIN } from "~/features/auth/schemas/auth-schemas";

/** Opções de "avisar ao chegar em" (mesmas do formulário de limite). */
export const alertPercentOptions = [50, 70, 80, 90, 100] as const;

type ParseResult<T> =
	| { success: true; data: T }
	| { success: false; errors: Partial<Record<string, string>> };

function collect<T>(
	schema: z.ZodType<T>,
	input: Record<string, unknown>,
): ParseResult<T> {
	const result = schema.safeParse(input);
	if (result.success) return { success: true, data: result.data };
	const errors: Partial<Record<string, string>> = {};
	for (const issue of result.error.issues) {
		const key = String(issue.path[0] ?? "form");
		errors[key] ??= issue.message;
	}
	return { success: false, errors };
}

const text = z.string().optional().default("");
const checkbox = z
	.string()
	.optional()
	.transform((value) => value === "on" || value === "true");

const profileSchema = z.object({ name: text }).transform((values, ctx) => {
	const name = values.name.trim();
	if (!name)
		ctx.addIssue({
			code: "custom",
			path: ["name"],
			message: "Como podemos te chamar?",
		});
	if (name.length > 60)
		ctx.addIssue({
			code: "custom",
			path: ["name"],
			message: "Use até 60 caracteres",
		});
	return { name };
});

const preferencesSchema = z
	.object({ weekStartsOn: text })
	.transform((values, ctx) => {
		const weekStartsOn = Number(values.weekStartsOn);
		if (weekStartsOn !== 0 && weekStartsOn !== 1) {
			ctx.addIssue({
				code: "custom",
				path: ["weekStartsOn"],
				message: "Escolha domingo ou segunda",
			});
		}
		return { weekStartsOn: weekStartsOn as 0 | 1 };
	});

const alertsSchema = z
	.object({
		limitAlerts: checkbox,
		alertAtPercent: text,
		weeklySummary: checkbox,
	})
	.transform((values, ctx) => {
		const alertAtPercent = Number(values.alertAtPercent || 80);
		if (!(alertPercentOptions as readonly number[]).includes(alertAtPercent)) {
			ctx.addIssue({
				code: "custom",
				path: ["alertAtPercent"],
				message: "Escolha uma das opções",
			});
		}
		return {
			limitAlerts: values.limitAlerts,
			alertAtPercent,
			weeklySummary: values.weeklySummary,
		};
	});

const changePasswordSchema = z
	.object({
		currentPassword: text,
		newPassword: text,
		confirmPassword: text,
		revokeOtherSessions: checkbox,
	})
	.transform((values, ctx) => {
		const issue = (path: string, message: string) =>
			ctx.addIssue({ code: "custom", path: [path], message });
		if (!values.currentPassword)
			issue("currentPassword", "Digite sua senha atual");
		if (values.newPassword.length < PASSWORD_MIN) {
			issue("newPassword", `Use pelo menos ${PASSWORD_MIN} caracteres`);
		} else if (values.newPassword === values.currentPassword) {
			issue("newPassword", "Escolha uma senha diferente da atual");
		}
		if (values.confirmPassword !== values.newPassword)
			issue("confirmPassword", "As senhas não são iguais");
		return {
			currentPassword: values.currentPassword,
			newPassword: values.newPassword,
			revokeOtherSessions: values.revokeOtherSessions,
		};
	});

export const parseProfile = (input: Record<string, unknown>) =>
	collect(profileSchema, input);
export const parsePreferences = (input: Record<string, unknown>) =>
	collect(preferencesSchema, input);
export const parseAlertSettings = (input: Record<string, unknown>) =>
	collect(alertsSchema, input);
export const parseChangePassword = (input: Record<string, unknown>) =>
	collect(changePasswordSchema, input);
