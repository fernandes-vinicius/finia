import type { Metadata } from "next";
import { Suspense } from "react";
import {
	CategoryFormDialog,
	CategoryFormProvider,
	CategoryList,
	NewCategoryButton,
} from "~/features/categories";
import { listCategoriesWithUsage } from "~/features/categories/services/category-service";
import { getUserScope } from "~/features/settings/services/user-scope";
import { PageHeader } from "~/shared/components/page-header";
import { Skeleton } from "~/shared/components/ui/skeleton";

export const metadata: Metadata = {
	title: "Categorias",
	description:
		"Crie, edite e organize as categorias das suas despesas e receitas.",
};

export default function CategoriesPage() {
	return (
		<CategoryFormProvider>
			<main className="container-app flex flex-col gap-6 py-2 md:py-6">
				<PageHeader
					title="Categorias"
					description="Organize suas despesas e receitas do seu jeito."
					actions={<NewCategoryButton />}
				/>
				<Suspense fallback={<CategoriesSkeleton />}>
					<CategoriesContent />
				</Suspense>
			</main>
			<CategoryFormDialog />
		</CategoryFormProvider>
	);
}

async function CategoriesContent() {
	const { userId } = await getUserScope();
	const items = await listCategoriesWithUsage(userId);
	return (
		<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
			<CategoryList
				kind="expense"
				items={items.filter((i) => i.category.kind === "expense")}
			/>
			<CategoryList
				kind="income"
				items={items.filter((i) => i.category.kind === "income")}
			/>
		</div>
	);
}

function CategoriesSkeleton() {
	return (
		<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
			<Skeleton className="h-96 rounded-xl" />
			<Skeleton className="h-64 rounded-xl" />
		</div>
	);
}
