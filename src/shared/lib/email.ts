import "server-only";

type Email = { to: string; subject: string; text: string };

/**
 * Envio de e-mail. Ainda sem provedor: em desenvolvimento o conteúdo vai
 * para o terminal (inclui links de troca de senha). Trocar por Resend/SES
 * antes de produção.
 */
export async function sendEmail({ to, subject, text }: Email): Promise<void> {
	if (process.env.NODE_ENV === "production") {
		console.warn(
			`[email] Sem provedor configurado. E-mail para ${to} não enviado: ${subject}`,
		);
		return;
	}
	console.info(
		`\n[email] Para: ${to}\n[email] Assunto: ${subject}\n[email] ${text}\n`,
	);
}
