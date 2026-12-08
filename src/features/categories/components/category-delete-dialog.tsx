"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { deleteCategoryAction } from "~/features/categories/actions/category-actions";
import type { Category } from "~/features/categories/types/category-types";
import { FormPanel } from "~/shared/components/form-panel";
import { Button } from "~/shared/components/ui/button";

type CategoryDeleteDialogProps = {
	category: Category;
	transactions: number;
	limits: number;
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

const plural = (count: number, one: string, many: string) =>
	`${count} ${count === 1 ? one : many}`;

/** Confirma a exclusão contando o que muda: transações ficam sem categoria e limites somem. */
export function CategoryDeleteDialog({
	category,
	transactions,
	limits,
	open,
	onOpenChange,
}: CategoryDeleteDialogProps) {
	const [isPending, startTransition] = useTransition();
	const confirm = () =>
		startTransition(async () => {
			const result = await deleteCategoryAction(category.id);
			if (!result.ok) {
				toast.error(result.errors.form ?? "Não deu para excluir.");
				return;
			}
			toast.success("Categoria excluída", { description: category.name });
			onOpenChange(false);
		});

	return (
		<FormPanel
			open={open}
			onOpenChange={onOpenChange}
			title="Excluir categoria"
			description={`Confirme a exclusão de ${category.name}.`}
			footer={
				<div className="grid w-full grid-cols-2 gap-2">
					<Button
						variant="outline"
						size="lg"
						onClick={() => onOpenChange(false)}
					>
						Cancelar
					</Button>
					<Button
						variant="destructive"
						size="lg"
						disabled={isPending}
						onClick={confirm}
					>
						Excluir
					</Button>
				</div>
			}
		>
			<div className="flex flex-col gap-3 text-muted-foreground">
				<p>
					<span className="font-medium text-foreground">{category.name}</span>{" "}
					será excluída. Não dá para desfazer.
				</p>
				{transactions > 0 || limits > 0 ? (
					<ul className="flex list-disc flex-col gap-1 pl-5">
						{transactions > 0 ? (
							<li>
								{plural(transactions, "transação fica", "transações ficam")} sem
								categoria (nada é apagado).
							</li>
						) : null}
						{limits > 0 ? (
							<li className="text-destructive">
								{plural(
									limits,
									"limite de gasto ligado a ela também é excluído",
									"limites de gasto ligados a ela também são excluídos",
								)}
								.
							</li>
						) : null}
					</ul>
				) : null}
			</div>
		</FormPanel>
	);
}
