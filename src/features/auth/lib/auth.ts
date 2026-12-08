import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { PASSWORD_MIN } from "~/features/auth/schemas/auth-schemas";
import { ensureUserDefaults } from "~/features/auth/services/user-defaults";
import { appConfig } from "~/shared/lib/app-config";
import { sendEmail } from "~/shared/lib/email";
import { prisma } from "~/shared/lib/prisma";

const extraOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
	.split(",")
	.map((origin) => origin.trim())
	.filter(Boolean);

/**
 * Endereço do app. Local: BETTER_AUTH_URL. Na Vercel, sem BETTER_AUTH_URL,
 * usa o domínio de produção do projeto; previews entram como origem confiável.
 */
const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL
	? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
	: undefined;
const vercelDeployment = process.env.VERCEL_URL
	? `https://${process.env.VERCEL_URL}`
	: undefined;
const baseURL = process.env.BETTER_AUTH_URL ?? vercelProduction;

/** Configuração do Better Auth: e-mail e senha agora; Google entra em `socialProviders`. */
export const auth = betterAuth({
	appName: appConfig.name,
	baseURL,
	database: prismaAdapter(prisma, { provider: "postgresql" }),
	trustedOrigins: [...extraOrigins, vercelProduction, vercelDeployment].filter(
		(origin): origin is string => Boolean(origin),
	),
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
	databaseHooks: {
		user: {
			create: {
				// Conta nova já nasce com categorias padrão e uma carteira.
				after: async (user) => {
					await ensureUserDefaults(user.id);
				},
			},
		},
	},
	plugins: [nextCookies()], // precisa ser o último plugin
});
