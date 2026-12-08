"use client";

import { CategoryForm } from "~/features/categories/components/category-form";
import { useCategoryForm } from "~/features/categories/components/category-form-provider";
import { FormPanel } from "~/shared/components/form-panel";
import { Button } from "~/shared/components/ui/button";

const FORM_ID = "category-form";

export function CategoryFormDialog() {
	const { open, category, kind, close } = useCategoryForm();
	return (
		<FormPanel
			open={open}
			onOpenChange={(next) => {
				if (!next) close();
			}}
			title={category ? "Editar categoria" : "Nova categoria"}
			description="Nome, tipo e ícone da categoria."
			footer={
				<Button type="submit" form={FORM_ID} size="xl">
					{category ? "Salvar" : "Criar categoria"}
				</Button>
			}
		>
			<CategoryForm
				key={category?.id ?? `new-${kind}`}
				id={FORM_ID}
				category={category}
				initialKind={kind}
				onSaved={close}
			/>
		</FormPanel>
	);
}
