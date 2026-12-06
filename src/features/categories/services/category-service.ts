import "server-only";
import { categoriesMock } from "~/features/categories/data/categories-mock";
import type { Category } from "~/features/categories/types/category-types";

// Protótipo: lê do mock. Na fase de back-end passa a consultar o Prisma por userId.
export async function listCategories(): Promise<Category[]> {
	return categoriesMock;
}
