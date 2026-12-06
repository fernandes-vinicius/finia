"use client";

import { toast } from "sonner";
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
					onClick={() =>
						// Protótipo: a exclusão de verdade entra com a Server Action.
						toast("Limite excluído", {
							description: limit.name,
							action: {
								label: "Desfazer",
								onClick: () => toast.success("Limite restaurado"),
							},
						})
					}
				>
					<TrashIcon />
					Excluir
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
