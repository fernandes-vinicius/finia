"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { setAccountArchivedAction } from "~/features/accounts/actions/account-actions";
import { useAccountForm } from "~/features/accounts/components/account-form-provider";
import type { Account } from "~/features/accounts/types/account-types";
import { useTransactionForm } from "~/features/transactions/components/transaction-form-provider";
import {
	ArchiveIcon,
	ArrowLeftRightIcon,
	MoreVerticalIcon,
	PencilIcon,
} from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "~/shared/components/ui/dropdown-menu";

export function AccountActions({ account }: { account: Account }) {
	const { openEdit } = useAccountForm();
	const { openNew } = useTransactionForm();
	const [isPending, startTransition] = useTransition();

	const setArchived = (archived: boolean) =>
		startTransition(async () => {
			const result = await setAccountArchivedAction(account.id, archived);
			if (!result.ok) {
				toast.error(result.errors.form ?? "Não deu para atualizar a conta.");
				return;
			}
			if (archived) {
				toast("Conta arquivada", {
					description: `${account.name} sai das listas, mas o histórico fica guardado.`,
					action: { label: "Desfazer", onClick: () => setArchived(false) },
				});
			} else {
				toast.success("Conta restaurada");
			}
		});
	const archive = () => setArchived(true);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						variant="ghost"
						size="icon-sm"
						aria-label={`Ações da conta ${account.name}`}
					/>
				}
			>
				<MoreVerticalIcon />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="min-w-48">
				<DropdownMenuItem onClick={() => openEdit(account)}>
					<PencilIcon />
					Editar
				</DropdownMenuItem>
				<DropdownMenuItem onClick={() => openNew("transfer")}>
					<ArrowLeftRightIcon />
					Nova transferência
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem disabled={isPending} onClick={archive}>
					<ArchiveIcon />
					Arquivar
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
