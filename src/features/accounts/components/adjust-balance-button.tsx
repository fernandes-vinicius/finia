"use client";

import { useId, useState, useTransition } from "react";
import { toast } from "sonner";
import { adjustAccountBalanceAction } from "~/features/accounts/actions/account-actions";
import {
	type AdjustBalanceErrors,
	parseAdjustBalanceForm,
} from "~/features/accounts/schemas/adjust-balance-schema";
import type { Account } from "~/features/accounts/types/account-types";
import {
	BALANCE_ADJUSTMENT_DESCRIPTION,
	balanceAdjustment,
} from "~/features/accounts/utils/balance-adjustment";
import { Amount } from "~/shared/components/amount";
import { FormPanel } from "~/shared/components/form-panel";
import { ScaleIcon } from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "~/shared/components/ui/field";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
	InputGroupText,
} from "~/shared/components/ui/input-group";
import { useMoneyMask } from "~/shared/hooks/use-money-mask";
import { formatBRL } from "~/shared/lib/money";

type AdjustBalanceButtonProps = {
	account: Account;
	/** Saldo de hoje calculado pelo app. */
	currentCents: number;
};

const centsToInput = (cents: number) =>
	`${cents < 0 ? "-" : ""}${(Math.abs(cents) / 100).toFixed(2).replace(".", ",")}`;

/** "Ajustar saldo": diz quanto tem de verdade e o app lança a diferença. */
export function AdjustBalanceButton({
	account,
	currentCents,
}: AdjustBalanceButtonProps) {
	const [open, setOpen] = useState(false);
	const formId = useId();
	return (
		<>
			<Button variant="outline" size="sm" onClick={() => setOpen(true)}>
				<ScaleIcon data-icon="inline-start" />
				Ajustar saldo
			</Button>
			<FormPanel
				open={open}
				onOpenChange={setOpen}
				title="Ajustar saldo"
				description={`Informe quanto tem hoje em ${account.name}.`}
				footer={
					<Button type="submit" form={formId} size="xl">
						Ajustar
					</Button>
				}
			>
				{open ? (
					<AdjustBalanceForm
						id={formId}
						account={account}
						currentCents={currentCents}
						onDone={() => setOpen(false)}
					/>
				) : null}
			</FormPanel>
		</>
	);
}

function AdjustBalanceForm({
	id,
	account,
	currentCents,
	onDone,
}: AdjustBalanceButtonProps & { id: string; onDone: () => void }) {
	const [errors, setErrors] = useState<AdjustBalanceErrors>({});
	const [isPending, startTransition] = useTransition();
	const balanceMask = useMoneyMask(centsToInput(currentCents), {
		allowNegative: true,
	});
	const parsed = parseAdjustBalanceForm({ balance: balanceMask.value });
	const preview = parsed.success
		? balanceAdjustment(currentCents, parsed.data.targetCents)
		: null;

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (isPending) return;
		const raw = Object.fromEntries(new FormData(event.currentTarget));
		startTransition(async () => {
			const response = await adjustAccountBalanceAction(account.id, raw);
			if (!response.ok) {
				setErrors(response.errors);
				if (response.errors.form) toast.error(response.errors.form);
				return;
			}
			const { adjustment } = response.data;
			if (!adjustment) {
				toast("O saldo já estava certo", { description: account.name });
			} else {
				toast.success("Saldo ajustado", {
					description: `${adjustment.type === "income" ? "Receita" : "Despesa"} de ${formatBRL(adjustment.amountCents)} lançada em ${account.name}.`,
				});
			}
			onDone();
		});
	}

	return (
		<form id={id} noValidate onSubmit={handleSubmit}>
			<FieldGroup>
				<Field data-invalid={Boolean(errors.balance) || undefined}>
					<FieldLabel htmlFor={`${id}-balance`}>
						Quanto tem em {account.name} agora
					</FieldLabel>
					<InputGroup>
						<InputGroupAddon>
							<InputGroupText>R$</InputGroupText>
						</InputGroupAddon>
						<InputGroupInput
							id={`${id}-balance`}
							name="balance"
							autoComplete="off"
							autoFocus
							placeholder="0,00"
							{...balanceMask}
							aria-invalid={Boolean(errors.balance) || undefined}
						/>
					</InputGroup>
					<FieldDescription>
						Pelo app, o saldo de hoje é{" "}
						<Amount cents={currentCents} size="sm" />. Use "-" se estiver
						negativo.
					</FieldDescription>
					<FieldError>{errors.balance}</FieldError>
				</Field>

				<div
					aria-live="polite"
					className="flex items-center justify-between gap-4 rounded-md bg-muted p-4"
				>
					{preview ? (
						<>
							<div className="flex flex-col gap-0.5">
								<span className="font-medium">
									{BALANCE_ADJUSTMENT_DESCRIPTION}
								</span>
								<span className="text-muted-foreground text-sm">
									{preview.type === "income" ? "Receita" : "Despesa"} paga hoje,
									para o saldo bater
								</span>
							</div>
							<Amount cents={preview.amountCents} tone={preview.type} signed />
						</>
					) : (
						<span className="text-muted-foreground text-sm">
							{parsed.success
								? "O saldo já está certo, nada será lançado."
								: "Digite o valor para ver o ajuste."}
						</span>
					)}
				</div>
			</FieldGroup>
		</form>
	);
}
