"use client";

import { useId, useState } from "react";
import type { Transaction } from "~/features/transactions/types/transaction-types";
import {
	type EditScope,
	editScopes,
} from "~/features/transactions/utils/edit-scopes";
import { FormPanel } from "~/shared/components/form-panel";
import { Button } from "~/shared/components/ui/button";
import { cn } from "~/shared/lib/utils";

type TransactionEditScopeDialogProps = {
	transaction: Transaction;
	stopsRepeating: boolean;
	pending: boolean;
	onConfirm: (scope: EditScope) => void;
	onCancel: () => void;
};

/** Ao salvar uma fixa ou parcela: só esta, esta e as próximas ou todas (como no Mobills). */
export function TransactionEditScopeDialog({
	transaction,
	stopsRepeating,
	pending,
	onConfirm,
	onCancel,
}: TransactionEditScopeDialogProps) {
	const id = useId();
	const scopes = editScopes(transaction, { stopsRepeating });
	const [scope, setScope] = useState<EditScope>("one");

	return (
		<FormPanel
			open
			onOpenChange={(open) => {
				if (!open) onCancel();
			}}
			title="Salvar alterações"
			description={`Escolha até onde vai a mudança em ${transaction.description}.`}
			footer={
				<div className="grid w-full grid-cols-2 gap-2">
					<Button variant="outline" size="lg" onClick={onCancel}>
						Cancelar
					</Button>
					<Button size="lg" disabled={pending} onClick={() => onConfirm(scope)}>
						Salvar
					</Button>
				</div>
			}
		>
			<div className="flex flex-col gap-4">
				<p className="text-muted-foreground">
					<span className="font-medium text-foreground">
						{transaction.description}
					</span>{" "}
					se repete. O que você quer alterar?
				</p>
				<fieldset className="flex flex-col gap-2">
					<legend className="sr-only">O que alterar</legend>
					{scopes.map((option) => (
						<label
							key={option.value}
							htmlFor={`${id}-${option.value}`}
							className={cn(
								"flex cursor-pointer items-center gap-3 rounded-2xl bg-muted px-4 py-3 transition-colors",
								scope === option.value && "bg-primary/10",
							)}
						>
							<input
								id={`${id}-${option.value}`}
								type="radio"
								name={`${id}-scope`}
								value={option.value}
								checked={scope === option.value}
								onChange={() => setScope(option.value)}
								className="size-5 shrink-0 accent-primary"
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
			</div>
		</FormPanel>
	);
}
