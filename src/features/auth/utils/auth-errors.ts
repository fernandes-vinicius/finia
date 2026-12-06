/** Erro devolvido pelo client do Better Auth (`{ error }`). */
type AuthError =
	| { code?: string; status?: number; message?: string }
	| null
	| undefined;

const messages: Record<string, string> = {
	INVALID_EMAIL_OR_PASSWORD: "E-mail ou senha incorretos.",
	INVALID_EMAIL: "Digite um e-mail válido.",
	INVALID_PASSWORD: "Senha incorreta.",
	USER_ALREADY_EXISTS: "Já existe uma conta com esse e-mail. Tente entrar.",
	USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
		"Já existe uma conta com esse e-mail. Tente entrar.",
	PASSWORD_TOO_SHORT: "A senha é muito curta.",
	PASSWORD_TOO_LONG: "A senha é muito longa.",
	INVALID_TOKEN: "Esse link expirou ou já foi usado. Peça um novo.",
	USER_NOT_FOUND: "Não encontramos essa conta.",
};

const FALLBACK = "Não deu certo agora. Tente de novo em instantes.";

/** Converte o erro do Better Auth numa frase simples, em português. */
export function authErrorMessage(error: AuthError): string {
	if (!error) return FALLBACK;
	if (error.status === 429)
		return "Muitas tentativas. Espere um minuto e tente de novo.";
	return (error.code && messages[error.code]) || FALLBACK;
}
