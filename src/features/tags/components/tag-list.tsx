"use client";

import { useTagForm } from "~/features/tags/components/tag-form-provider";
import { TagRowActions } from "~/features/tags/components/tag-row-actions";
import type { TagWithUsage } from "~/features/tags/types/tag-types";
import { IconBadge } from "~/shared/components/icon-badge";
import { HashIcon, PlusIcon } from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";
import { Card, CardContent } from "~/shared/components/ui/card";

const usageLabel = (count: number) =>
	count === 0
		? "Sem transações"
		: `${count} ${count === 1 ? "transação" : "transações"}`;

/** Lista de tags com quantas transações usam cada uma. */
export function TagList({ items }: { items: TagWithUsage[] }) {
	const { openNew } = useTagForm();
	return (
		<section aria-labelledby="tags-lista" className="flex flex-col gap-3">
			<div className="flex items-center justify-between gap-2 px-1">
				<h2 id="tags-lista" className="font-heading text-xl">
					Suas tags{" "}
					<span className="text-base text-muted-foreground">
						({items.length})
					</span>
				</h2>
				<Button variant="ghost" size="sm" onClick={openNew}>
					<PlusIcon />
					Adicionar
				</Button>
			</div>
			<Card className="py-2">
				<CardContent className="px-2">
					{items.length === 0 ? (
						<p className="px-3 py-6 text-center text-muted-foreground text-sm">
							Nenhuma tag ainda. Crie aqui ou direto no formulário da transação,
							em "Mais detalhes".
						</p>
					) : (
						<ul className="grid grid-cols-1 lg:grid-cols-2">
							{items.map((item) => (
								<li
									key={item.tag.id}
									className="flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-muted/60"
								>
									<IconBadge icon={HashIcon} tone="brand" />
									<div className="flex min-w-0 flex-1 flex-col">
										<span className="truncate font-medium">
											{item.tag.name}
										</span>
										<span className="text-muted-foreground text-xs">
											{usageLabel(item.transactions)}
										</span>
									</div>
									<TagRowActions item={item} />
								</li>
							))}
						</ul>
					)}
				</CardContent>
			</Card>
		</section>
	);
}
