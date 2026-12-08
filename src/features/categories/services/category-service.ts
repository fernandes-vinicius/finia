import "server-only";
import type {
	Category,
	CategoryWithUsage,
} from "~/features/categories/types/category-types";
import { toCategory } from "~/features/transactions/services/transaction-mapper";
import { prisma } from "~/shared/lib/prisma";

export async function listCategories(userId: string): Promise<Category[]> {
	const rows = await prisma.category.findMany({
		where: { userId },
		orderBy: { createdAt: "asc" },
	});
	return rows.map(toCategory);
}

/** Categorias com quanto cada uma é usada (para a tela de categorias). */
export async function listCategoriesWithUsage(
	userId: string,
): Promise<CategoryWithUsage[]> {
	const rows = await prisma.category.findMany({
		where: { userId },
		orderBy: [{ name: "asc" }],
		include: {
			_count: {
				select: { transactions: { where: { skipped: false } }, limits: true },
			},
		},
	});
	return rows.map((row) => ({
		category: toCategory(row),
		transactions: row._count.transactions,
		limits: row._count.limits,
	}));
}
