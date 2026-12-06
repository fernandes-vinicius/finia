import { describe, expect, it } from "vitest";
import {
	parseForgotPassword,
	parseResetPassword,
	parseSignIn,
	parseSignUp,
} from "~/features/auth/schemas/auth-schemas";

describe("parseSignIn", () => {
	it("normaliza o e-mail", () => {
		expect(
			parseSignIn({ email: "  Voce@Exemplo.COM ", password: "12345678" }),
		).toEqual({
			success: true,
			data: { email: "voce@exemplo.com", password: "12345678" },
		});
	});

	it("pede e-mail válido e senha", () => {
		const result = parseSignIn({ email: "voce", password: "" });
		expect(result.success).toBe(false);
		if (result.success) return;
		expect(Object.keys(result.errors).sort()).toEqual(["email", "password"]);
	});
});

describe("parseSignUp", () => {
	const base = {
		name: "Vinícius",
		email: "voce@exemplo.com",
		password: "senhaforte1",
		confirmPassword: "senhaforte1",
	};

	it("aceita dados válidos", () => {
		expect(parseSignUp(base)).toEqual({
			success: true,
			data: {
				name: "Vinícius",
				email: "voce@exemplo.com",
				password: "senhaforte1",
			},
		});
	});

	it("exige senha de 8+ caracteres e confirmação igual, mostrando tudo de uma vez", () => {
		const result = parseSignUp({
			...base,
			name: "",
			password: "curta",
			confirmPassword: "outra",
		});
		expect(result.success).toBe(false);
		if (result.success) return;
		expect(Object.keys(result.errors).sort()).toEqual([
			"confirmPassword",
			"name",
			"password",
		]);
	});
});

describe("parseForgotPassword / parseResetPassword", () => {
	it("esqueci a senha pede só o e-mail", () => {
		expect(parseForgotPassword({ email: "voce@exemplo.com" }).success).toBe(
			true,
		);
		expect(parseForgotPassword({ email: "" }).success).toBe(false);
	});

	it("nova senha exige confirmação igual", () => {
		expect(
			parseResetPassword({
				password: "senhaforte1",
				confirmPassword: "senhaforte1",
			}),
		).toEqual({
			success: true,
			data: { password: "senhaforte1" },
		});
		const result = parseResetPassword({
			password: "senhaforte1",
			confirmPassword: "outra",
		});
		expect(result.success || result.errors.confirmPassword).toBe(
			"As senhas não são iguais",
		);
	});
});
