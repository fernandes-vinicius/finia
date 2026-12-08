"use client";

import Link from "next/link";
import { useState } from "react";
import { TagDeleteDialog } from "~/features/tags/components/tag-delete-dialog";
import { useTagForm } from "~/features/tags/components/tag-form-provider";
import type { TagWithUsage } from "~/features/tags/types/tag-types";
import {
	ArrowRightLeftIcon,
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

/** A busca de transações também procura pelo nome das tags. */
export const tagTransactionsHref = (name: string) =>
	`/transacoes?busca=${encodeURIComponent(name)}`;

export function TagRowActions({ item }: { item: TagWithUsage }) {
	const { openEdit } = useTagForm();
	const [deleteOpen, setDeleteOpen] = useState(false);
	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label={`Ações de #${item.tag.name}`}
						/>
					}
				>
					<MoreVerticalIcon />
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="min-w-44">
					<DropdownMenuItem onClick={() => openEdit(item.tag)}>
						<PencilIcon />
						Renomear
					</DropdownMenuItem>
					{item.transactions > 0 ? (
						<DropdownMenuItem
							render={<Link href={tagTransactionsHref(item.tag.name)} />}
						>
							<ArrowRightLeftIcon />
							Ver transações
						</DropdownMenuItem>
					) : null}
					<DropdownMenuSeparator />
					<DropdownMenuItem
						variant="destructive"
						onClick={() => setDeleteOpen(true)}
					>
						<TrashIcon />
						Excluir
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
			{deleteOpen ? (
				<TagDeleteDialog
					tag={item.tag}
					transactions={item.transactions}
					open={deleteOpen}
					onOpenChange={setDeleteOpen}
				/>
			) : null}
		</>
	);
}
