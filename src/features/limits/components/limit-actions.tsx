"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { deleteLimitAction } from "~/features/limits/actions/limit-actions";
import { useLimitForm } from "~/features/limits/components/limit-form-provider";
import type { SpendingLimit } from "~/features/limits/types/limit-types";
import {
	MoreVerticalIcon,
	PencilIcon,
	TrashIcon,
} from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "~/shared/components/ui/dropdown-menu";

export function LimitActions({ limit }: { limit: SpendingLimit }) {
	const { openEdit } = useLimitForm();
	const [isPending, startTransition] = useTransition();

	// Exclusão é definitiva: pede confirmação no próprio aviso.
	const confirmDelete = () =>
		toast(`Excluir o limite "${limit.name}"?`, {
			description: "Suas transações continuam; só o limite some.",
			action: {
				label: "Excluir",
				onClick: () =>
					startTransition(async () => {
						const result = await deleteLimitAction(limit.id);
						if (result.ok) toast.success("Limite excluído");
						else toast.error(result.errors.form ?? "Não deu para excluir.");
					}),
			},
		});

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						variant="ghost"
						size="icon-sm"
						aria-label={`Ações do limite ${limit.name}`}
					/>
				}
			>
				<MoreVerticalIcon />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="min-w-44">
				<DropdownMenuItem onClick={() => openEdit(limit)}>
					<PencilIcon />
					Editar
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem
					variant="destructive"
					disabled={isPending}
					onClick={confirmDelete}
				>
					<TrashIcon />
					Excluir
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
