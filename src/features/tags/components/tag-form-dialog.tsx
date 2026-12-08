"use client";

import { TagForm } from "~/features/tags/components/tag-form";
import { useTagForm } from "~/features/tags/components/tag-form-provider";
import { FormPanel } from "~/shared/components/form-panel";
import { Button } from "~/shared/components/ui/button";

const FORM_ID = "tag-form";

export function TagFormDialog() {
	const { open, tag, close } = useTagForm();
	return (
		<FormPanel
			open={open}
			onOpenChange={(next) => {
				if (!next) close();
			}}
			title={tag ? "Renomear tag" : "Nova tag"}
			description="Tags ajudam a achar transações de vários tipos e categorias."
			footer={
				<Button type="submit" form={FORM_ID} size="xl">
					{tag ? "Salvar" : "Criar tag"}
				</Button>
			}
		>
			<TagForm key={tag?.id ?? "new"} id={FORM_ID} tag={tag} onSaved={close} />
		</FormPanel>
	);
}
