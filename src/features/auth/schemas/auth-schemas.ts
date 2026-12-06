import { z } from "zod";

/**
 * Validação dos formulários de acesso. Recebem o FormData cru (strings) e
 * mostram todos os erros de uma vez (regras no transform/superRefine).
 */

export const PASSWORD_MIN = 8;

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
const isEmail = (value: string) => z.email().safeParse(value).success;

const signInSchema = z
	.object({ email: text, password: text })
	.transform((values, ctx) => {
		const email = values.email.trim().toLowerCase();
		if (!isEmail(email))
			ctx.addIssue({
				code: "custom",
				path: ["email"],
				message: "Digite um e-mail válido",
			});
		if (!values.password)
			ctx.addIssue({
				code: "custom",
				path: ["password"],
				message: "Digite sua senha",
			});
		return { email, password: values.password };
	});

const signUpSchema = z
	.object({ name: text, email: text, password: text, confirmPassword: text })
	.transform((values, ctx) => {
		const issue = (path: string, message: string) =>
			ctx.addIssue({ code: "custom", path: [path], message });
		const name = values.name.trim();
		const email = values.email.trim().toLowerCase();
		if (!name) issue("name", "Como podemos te chamar?");
		if (!isEmail(email)) issue("email", "Digite um e-mail válido");
		if (values.password.length < PASSWORD_MIN)
			issue("password", `Use pelo menos ${PASSWORD_MIN} caracteres`);
		if (values.confirmPassword !== values.password)
			issue("confirmPassword", "As senhas não são iguais");
		return { name, email, password: values.password };
	});

const forgotSchema = z.object({ email: text }).transform((values, ctx) => {
	const email = values.email.trim().toLowerCase();
	if (!isEmail(email))
		ctx.addIssue({
			code: "custom",
			path: ["email"],
			message: "Digite um e-mail válido",
		});
	return { email };
});

const resetSchema = z
	.object({ password: text, confirmPassword: text })
	.transform((values, ctx) => {
		if (values.password.length < PASSWORD_MIN) {
			ctx.addIssue({
				code: "custom",
				path: ["password"],
				message: `Use pelo menos ${PASSWORD_MIN} caracteres`,
			});
		}
		if (values.confirmPassword !== values.password) {
			ctx.addIssue({
				code: "custom",
				path: ["confirmPassword"],
				message: "As senhas não são iguais",
			});
		}
		return { password: values.password };
	});

export const parseSignIn = (input: Record<string, unknown>) =>
	collect(signInSchema, input);
export const parseSignUp = (input: Record<string, unknown>) =>
	collect(signUpSchema, input);
export const parseForgotPassword = (input: Record<string, unknown>) =>
	collect(forgotSchema, input);
export const parseResetPassword = (input: Record<string, unknown>) =>
	collect(resetSchema, input);
