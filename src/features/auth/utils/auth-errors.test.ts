import { describe, expect, it } from "vitest";
import { authErrorMessage } from "~/features/auth/utils/auth-errors";

describe("authErrorMessage", () => {
	it("traduz os códigos conhecidos do Better Auth", () => {
		expect(authErrorMessage({ code: "INVALID_EMAIL_OR_PASSWORD" })).toBe(
			"E-mail ou senha incorretos.",
		);
		expect(
			authErrorMessage({ code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" }),
		).toBe("Já existe uma conta com esse e-mail. Tente entrar.");
		expect(authErrorMessage({ code: "INVALID_TOKEN" })).toBe(
			"Esse link expirou ou já foi usado. Peça um novo.",
		);
	});

	it("trata excesso de tentativas pelo status", () => {
		expect(authErrorMessage({ status: 429 })).toBe(
			"Muitas tentativas. Espere um minuto e tente de novo.",
		);
	});

	it("tem uma mensagem padrão", () => {
		expect(authErrorMessage({ code: "ALGO_NOVO" })).toBe(
			"Não deu certo agora. Tente de novo em instantes.",
		);
		expect(authErrorMessage(null)).toBe(
			"Não deu certo agora. Tente de novo em instantes.",
		);
	});
});
