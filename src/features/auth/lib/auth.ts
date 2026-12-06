import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { PASSWORD_MIN } from "~/features/auth/schemas/auth-schemas";
import { appConfig } from "~/shared/lib/app-config";
import { sendEmail } from "~/shared/lib/email";
import { prisma } from "~/shared/lib/prisma";

const extraOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
	.split(",")
	.map((origin) => origin.trim())
	.filter(Boolean);

/** Configuração do Better Auth: e-mail e senha agora; Google entra em `socialProviders`. */
export const auth = betterAuth({
	appName: appConfig.name,
	database: prismaAdapter(prisma, { provider: "postgresql" }),
	trustedOrigins: extraOrigins,
	emailAndPassword: {
		enabled: true,
		minPasswordLength: PASSWORD_MIN,
		autoSignIn: true,
		revokeSessionsOnPasswordReset: true,
		sendResetPassword: async ({ user, url }) => {
			// Sem `await`: não deixa o tempo de resposta revelar se o e-mail existe.
			void sendEmail({
				to: user.email,
				subject: `${appConfig.name}: redefina sua senha`,
				text: `Olá, ${user.name}! Para criar uma nova senha, acesse: ${url} (o link vale por 1 hora).`,
			});
		},
	},
	plugins: [nextCookies()], // precisa ser o último plugin
});
