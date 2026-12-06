"use client";

import { AccountForm } from "~/features/accounts/components/account-form";
import { useAccountForm } from "~/features/accounts/components/account-form-provider";
import { FormPanel } from "~/shared/components/form-panel";
import { Button } from "~/shared/components/ui/button";

const FORM_ID = "account-form";

/** Formulário num painel que sobe de baixo (celular e desktop). */
export function AccountFormDialog() {
	const { open, account, close } = useAccountForm();
	const title = account ? "Editar conta" : "Nova conta";
	const description =
		"Carteira, banco, reserva ou investimento: cada lugar onde seu dinheiro fica.";
	const form = (
		<AccountForm
			key={account?.id ?? "new"}
			id={FORM_ID}
			account={account}
			onSaved={close}
		/>
	);
	const submit = (
		<Button type="submit" form={FORM_ID} size="xl">
			{account ? "Salvar" : "Criar conta"}
		</Button>
	);
	const onOpenChange = (next: boolean) => {
		if (!next) close();
	};
	return (
		<FormPanel
			open={open}
			onOpenChange={onOpenChange}
			title={title}
			description={description}
			footer={submit}
		>
			{form}
		</FormPanel>
	);
}
