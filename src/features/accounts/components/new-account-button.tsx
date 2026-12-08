"use client";

import { useAccountForm } from "~/features/accounts/components/account-form-provider";
import { PlusIcon } from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";
import { cn } from "~/shared/lib/utils";

/**
 * `compact`: no celular vira só o "+" (divide a linha com o seletor de mês);
 * o texto continua para leitores de tela.
 */
export function NewAccountButton({ compact = false }: { compact?: boolean }) {
	const { openNew } = useAccountForm();
	return (
		<Button
			size="xl"
			className={cn(compact && "max-sm:w-11 max-sm:px-0")}
			onClick={openNew}
		>
			<PlusIcon />
			<span className={cn(compact && "max-sm:sr-only")}>Nova conta</span>
		</Button>
	);
}
