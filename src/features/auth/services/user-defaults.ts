import "server-only";
import { defaultCategories } from "~/features/categories/data/default-categories";
import { prisma } from "~/shared/lib/prisma";

/**
 * Prepara a conta: categorias padrão e uma "Carteira". Idempotente: só cria o
 * que ainda não existe (roda no cadastro e como garantia em contas antigas).
 */
export async function ensureUserDefaults(userId: string): Promise<void> {
	const [categories, accounts] = await Promise.all([
		prisma.category.count({ where: { userId } }),
		prisma.financialAccount.count({ where: { userId } }),
	]);
	await prisma.$transaction([
		...(categories === 0
			? [
					prisma.category.createMany({
						data: defaultCategories.map((category) => ({
							...category,
							userId,
						})),
					}),
				]
			: []),
		...(accounts === 0
			? [
					prisma.financialAccount.create({
						data: {
							userId,
							name: "Carteira",
							type: "wallet",
							initialBalanceCents: 0,
						},
					}),
				]
			: []),
	]);
}
