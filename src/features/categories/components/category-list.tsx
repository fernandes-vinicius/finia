"use client";

import { useCategoryForm } from "~/features/categories/components/category-form-provider";
import { CategoryIcon } from "~/features/categories/components/category-icon";
import { CategoryRowActions } from "~/features/categories/components/category-row-actions";
import type {
	CategoryKind,
	CategoryWithUsage,
} from "~/features/categories/types/category-types";
import { PlusIcon } from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";
import { Card, CardContent } from "~/shared/components/ui/card";

const titles: Record<CategoryKind, string> = {
	expense: "Despesas",
	income: "Receitas",
};

function usageLabel({ transactions, limits }: CategoryWithUsage): string {
	const parts = [
		transactions === 0
			? "Sem transações"
			: `${transactions} ${transactions === 1 ? "transação" : "transações"}`,
	];
	if (limits > 0)
		parts.push(`${limits} ${limits === 1 ? "limite" : "limites"}`);
	return parts.join(" · ");
}

/** Uma seção por tipo, com a lista de categorias e um atalho para criar outra. */
export function CategoryList({
	kind,
	items,
}: {
	kind: CategoryKind;
	items: CategoryWithUsage[];
}) {
	const { openNew } = useCategoryForm();
	const headingId = `categorias-${kind}`;
	return (
		<section aria-labelledby={headingId} className="flex flex-col gap-3">
			<div className="flex items-center justify-between gap-2 px-1">
				<h2 id={headingId} className="font-heading text-xl">
					{titles[kind]}{" "}
					<span className="text-base text-muted-foreground">
						({items.length})
					</span>
				</h2>
				<Button variant="ghost" size="sm" onClick={() => openNew(kind)}>
					<PlusIcon />
					Adicionar
				</Button>
			</div>
			<Card className="py-2">
				<CardContent className="px-2">
					{items.length === 0 ? (
						<p className="px-3 py-6 text-center text-muted-foreground text-sm">
							Nenhuma categoria de {titles[kind].toLowerCase()} ainda.
						</p>
					) : (
						<ul className="flex flex-col">
							{items.map((item) => (
								<li
									key={item.category.id}
									className="flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-muted/60"
								>
									<CategoryIcon category={item.category} />
									<div className="flex min-w-0 flex-1 flex-col">
										<span className="truncate font-medium">
											{item.category.name}
										</span>
										<span className="text-muted-foreground text-xs">
											{usageLabel(item)}
										</span>
									</div>
									<CategoryRowActions item={item} />
								</li>
							))}
						</ul>
					)}
				</CardContent>
			</Card>
		</section>
	);
}
