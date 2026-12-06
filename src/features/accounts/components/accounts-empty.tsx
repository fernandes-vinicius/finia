import { NewAccountButton } from "~/features/accounts/components/new-account-button";
import { EmptyState } from "~/shared/components/empty-state";

export function AccountsEmpty() {
	return (
		<EmptyState
			illustration="accounts"
			title="Nenhuma conta ainda"
			description="Cadastre onde seu dinheiro fica e veja o saldo de cada lugar."
			action={<NewAccountButton />}
			surface
		/>
	);
}
