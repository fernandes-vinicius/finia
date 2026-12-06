"use client";

import { toast } from "sonner";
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
				<DropdownMenuItem
					onClick={() =>
						// Protótipo: arquivar de verdade entra com a Server Action.
						toast("Conta arquivada", {
							description: `${account.name} sai das listas, mas o histórico fica guardado.`,
							action: {
								label: "Desfazer",
								onClick: () => toast.success("Conta restaurada"),
							},
						})
					}
				>
					<ArchiveIcon />
					Arquivar
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
