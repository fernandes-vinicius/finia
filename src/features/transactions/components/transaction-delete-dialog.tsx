"use client";

import { useId, useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteTransactionAction } from "~/features/transactions/actions/transaction-actions";
import type { Transaction } from "~/features/transactions/types/transaction-types";
import {
	type DeleteScope,
	deleteScopes,
} from "~/features/transactions/utils/delete-scopes";
import { FormPanel } from "~/shared/components/form-panel";
import { Button } from "~/shared/components/ui/button";
import { cn } from "~/shared/lib/utils";

type TransactionDeleteDialogProps = {
	transaction: Transaction;
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

/**
 * Confirmação de exclusão, como no Mobills: fixas e parcelas perguntam o
 * alcance (só esta, esta e as próximas, todas); as demais só confirmam.
 */
export function TransactionDeleteDialog({
	transaction,
	open,
	onOpenChange,
}: TransactionDeleteDialogProps) {
	const id = useId();
	const scopes = deleteScopes(transaction);
	const asksScope = scopes.length > 1;
	const [scope, setScope] = useState<DeleteScope>("one");
	const [isPending, startTransition] = useTransition();

	const confirm = () =>
		startTransition(async () => {
			const result = await deleteTransactionAction(transaction.id, scope);
			if (!result.ok) {
				toast.error(result.errors.form ?? "Não deu para excluir.");
				return;
			}
			toast.success(
				scope === "one" ? "Transação excluída" : "Transações excluídas",
			);
			onOpenChange(false);
		});

	return (
		<FormPanel
			open={open}
			onOpenChange={onOpenChange}
			title="Excluir transação"
			description={`Confirme a exclusão de ${transaction.description}.`}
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
			<div className="flex flex-col gap-4">
				<p className="text-muted-foreground">
					<span className="font-medium text-foreground">
						{transaction.description}
					</span>
					{asksScope
						? " se repete. O que você quer excluir?"
						: " será excluída. Não dá para desfazer."}
				</p>
				{asksScope ? (
					<fieldset className="flex flex-col gap-2">
						<legend className="sr-only">O que excluir</legend>
						{scopes.map((option) => (
							<label
								key={option.value}
								htmlFor={`${id}-${option.value}`}
								className={cn(
									"flex cursor-pointer items-center gap-3 rounded-2xl bg-muted px-4 py-3 transition-colors",
									scope === option.value && "bg-destructive/10",
								)}
							>
								<input
									id={`${id}-${option.value}`}
									type="radio"
									name={`${id}-scope`}
									value={option.value}
									checked={scope === option.value}
									onChange={() => setScope(option.value)}
									className="size-5 shrink-0 accent-destructive"
								/>
								<span className="flex flex-col">
									<span className="font-medium">{option.label}</span>
									<span className="text-muted-foreground text-xs">
										{option.description}
									</span>
								</span>
							</label>
						))}
					</fieldset>
				) : null}
			</div>
		</FormPanel>
	);
}
