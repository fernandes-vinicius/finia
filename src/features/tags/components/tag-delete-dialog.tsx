"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { deleteTagAction } from "~/features/tags/actions/tag-actions";
import type { Tag } from "~/features/tags/types/tag-types";
import { FormPanel } from "~/shared/components/form-panel";
import { Button } from "~/shared/components/ui/button";

type TagDeleteDialogProps = {
	tag: Tag;
	transactions: number;
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

/** Confirma a exclusão: a tag sai das transações, que continuam como estão. */
export function TagDeleteDialog({
	tag,
	transactions,
	open,
	onOpenChange,
}: TagDeleteDialogProps) {
	const [isPending, startTransition] = useTransition();
	const confirm = () =>
		startTransition(async () => {
			const result = await deleteTagAction(tag.id);
			if (!result.ok) {
				toast.error(result.errors.form ?? "Não deu para excluir.");
				return;
			}
			toast.success("Tag excluída", { description: `#${tag.name}` });
			onOpenChange(false);
		});

	return (
		<FormPanel
			open={open}
			onOpenChange={onOpenChange}
			title="Excluir tag"
			description={`Confirme a exclusão de #${tag.name}.`}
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
					<span className="font-medium text-foreground">#{tag.name}</span> será
					excluída. Não dá para desfazer.
				</p>
				{transactions > 0 ? (
					<p>
						Ela sai de{" "}
						{transactions === 1 ? "1 transação" : `${transactions} transações`},
						mas nenhuma transação é apagada.
					</p>
				) : null}
			</div>
		</FormPanel>
	);
}
