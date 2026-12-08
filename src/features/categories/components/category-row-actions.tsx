"use client";

import { useState } from "react";
import { CategoryDeleteDialog } from "~/features/categories/components/category-delete-dialog";
import { useCategoryForm } from "~/features/categories/components/category-form-provider";
import type { CategoryWithUsage } from "~/features/categories/types/category-types";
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

export function CategoryRowActions({ item }: { item: CategoryWithUsage }) {
	const { openEdit } = useCategoryForm();
	const [deleteOpen, setDeleteOpen] = useState(false);
	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label={`Ações de ${item.category.name}`}
						/>
					}
				>
					<MoreVerticalIcon />
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="min-w-40">
					<DropdownMenuItem onClick={() => openEdit(item.category)}>
						<PencilIcon />
						Editar
					</DropdownMenuItem>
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
				<CategoryDeleteDialog
					category={item.category}
					transactions={item.transactions}
					limits={item.limits}
					open={deleteOpen}
					onOpenChange={setDeleteOpen}
				/>
			) : null}
		</>
	);
}
