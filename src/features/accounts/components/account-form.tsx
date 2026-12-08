"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { saveAccountAction } from "~/features/accounts/actions/account-actions";
import {
	type AccountFormErrors,
	accountTypes,
	parseAccountForm,
} from "~/features/accounts/schemas/account-form-schema";
import type {
	Account,
	AccountType,
} from "~/features/accounts/types/account-types";
import { accountTypeMeta } from "~/features/accounts/utils/account-type-meta";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldLegend,
	FieldSet,
} from "~/shared/components/ui/field";
import { Input } from "~/shared/components/ui/input";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
	InputGroupText,
} from "~/shared/components/ui/input-group";
import {
	ToggleGroup,
	ToggleGroupItem,
} from "~/shared/components/ui/toggle-group";
import { useMoneyMask } from "~/shared/hooks/use-money-mask";

type AccountFormProps = {
	id: string;
	account: Account | null;
	onSaved: () => void;
};

const amountToInput = (cents: number) =>
	`${cents < 0 ? "-" : ""}${(Math.abs(cents) / 100).toFixed(2).replace(".", ",")}`;

export function AccountForm({ id, account, onSaved }: AccountFormProps) {
	const [type, setType] = useState<AccountType>(account?.type ?? "checking");
	const [errors, setErrors] = useState<AccountFormErrors>({});
	const [, startTransition] = useTransition();
	const balanceMask = useMoneyMask(
		account ? amountToInput(account.initialBalanceCents) : "",
		{ allowNegative: true },
	);

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const result = parseAccountForm(
			Object.fromEntries(new FormData(event.currentTarget)),
		);
		if (!result.success) {
			setErrors(result.errors);
			return;
		}
		setErrors({});
		const raw = Object.fromEntries(new FormData(event.currentTarget));
		const name = result.data.name;
		startTransition(async () => {
			const response = await saveAccountAction(raw, account?.id);
			if (!response.ok) {
				setErrors(response.errors);
				if (response.errors.form) toast.error(response.errors.form);
				return;
			}
			toast.success(account ? "Conta atualizada" : "Conta criada", {
				description: name,
			});
			onSaved();
		});
	}

	return (
		<form id={id} noValidate onSubmit={handleSubmit}>
			<FieldGroup>
				<Field data-invalid={Boolean(errors.name) || undefined}>
					<FieldLabel htmlFor={`${id}-name`}>Nome</FieldLabel>
					<Input
						id={`${id}-name`}
						name="name"
						autoComplete="off"
						placeholder="Ex.: Nubank, Carteira, Reserva"
						defaultValue={account?.name}
						aria-invalid={Boolean(errors.name) || undefined}
					/>
					<FieldError>{errors.name}</FieldError>
				</Field>

				<FieldSet>
					<FieldLegend variant="label" id={`${id}-type-label`}>
						Tipo
					</FieldLegend>
					<input type="hidden" name="type" value={type} />
					<ToggleGroup
						aria-labelledby={`${id}-type-label`}
						variant="outline"
						className="grid w-full grid-cols-2"
						value={[type]}
						onValueChange={(value) => {
							if (value[0]) setType(value[0] as AccountType);
						}}
					>
						{accountTypes.map((option) => {
							const meta = accountTypeMeta[option];
							return (
								<ToggleGroupItem
									key={option}
									value={option}
									className="justify-start"
								>
									<meta.icon />
									{meta.label}
								</ToggleGroupItem>
							);
						})}
					</ToggleGroup>
				</FieldSet>

				<Field data-invalid={Boolean(errors.initialBalance) || undefined}>
					<FieldLabel htmlFor={`${id}-balance`}>Saldo inicial</FieldLabel>
					<InputGroup>
						<InputGroupAddon>
							<InputGroupText>R$</InputGroupText>
						</InputGroupAddon>
						<InputGroupInput
							id={`${id}-balance`}
							name="initialBalance"
							autoComplete="off"
							placeholder="0,00"
							{...balanceMask}
							aria-invalid={Boolean(errors.initialBalance) || undefined}
						/>
					</InputGroup>
					<FieldDescription>
						Quanto tinha na conta antes de começar a usar o Finia. Use "-" se
						estiver negativa.
					</FieldDescription>
					<FieldError>{errors.initialBalance}</FieldError>
				</Field>
			</FieldGroup>
		</form>
	);
}
