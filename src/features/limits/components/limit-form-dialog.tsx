"use client";

import { LimitForm } from "~/features/limits/components/limit-form";
import { useLimitForm } from "~/features/limits/components/limit-form-provider";
import type { LimitFormOptions } from "~/features/limits/types/limit-form-types";
import { FormPanel } from "~/shared/components/form-panel";
import { Button } from "~/shared/components/ui/button";

const FORM_ID = "limit-form";

/** Formulário num painel que sobe de baixo (celular e desktop). */
export function LimitFormDialog({ options }: { options: LimitFormOptions }) {
	const { state, close } = useLimitForm();
	const title = state.limit ? "Editar limite" : "Novo limite de gasto";
	const description =
		"Escolha quanto quer gastar e em quê. O Finia acompanha e avisa você.";
	const form = (
		<LimitForm
			key={state.limit?.id ?? "new"}
			id={FORM_ID}
			limit={state.limit}
			options={options}
			onSaved={close}
		/>
	);
	const submit = (
		<Button type="submit" form={FORM_ID} size="xl">
			{state.limit ? "Salvar" : "Criar limite"}
		</Button>
	);
	const onOpenChange = (open: boolean) => {
		if (!open) close();
	};

	return (
		<FormPanel
			open={state.open}
			onOpenChange={onOpenChange}
			title={title}
			description={description}
			footer={submit}
		>
			{form}
		</FormPanel>
	);
}
