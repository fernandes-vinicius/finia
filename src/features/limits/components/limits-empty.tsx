import { NewLimitButton } from "~/features/limits/components/new-limit-button";
import { EmptyState } from "~/shared/components/empty-state";

export function LimitsEmpty() {
	return (
		<EmptyState
			illustration="limits"
			title="Nenhum limite por aqui"
			description="Crie um limite e veja quanto ainda pode gastar, sem fazer conta."
			action={<NewLimitButton />}
			surface
		/>
	);
}
