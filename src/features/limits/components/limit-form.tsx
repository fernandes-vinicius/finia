"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { saveLimitAction } from "~/features/limits/actions/limit-actions";
import {
	ALL_EXPENSES,
	alertOptions,
	type LimitFormErrors,
	parseLimitForm,
} from "~/features/limits/schemas/limit-form-schema";
import {
	type LimitFormOptions,
	limitPeriodLabels,
} from "~/features/limits/types/limit-form-types";
import type {
	LimitPeriod,
	SpendingLimit,
} from "~/features/limits/types/limit-types";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "~/shared/components/ui/field";
import { Input } from "~/shared/components/ui/input";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
	InputGroupText,
} from "~/shared/components/ui/input-group";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/shared/components/ui/select";
import {
	ToggleGroup,
	ToggleGroupItem,
} from "~/shared/components/ui/toggle-group";
import { useMoneyMask } from "~/shared/hooks/use-money-mask";
import { formatBRL } from "~/shared/lib/money";

type LimitFormProps = {
	id: string;
	limit: SpendingLimit | null;
	options: LimitFormOptions;
	onSaved: () => void;
};

const amountToInput = (cents: number) =>
	(cents / 100).toFixed(2).replace(".", ",");

/** Ex.: "R$ 100 por semana com Restaurante". Avisa ao chegar no % escolhido e ao passar do valor. */
export function LimitForm({ id, limit, options, onSaved }: LimitFormProps) {
	const [period, setPeriod] = useState<LimitPeriod>(limit?.period ?? "weekly");
	const [errors, setErrors] = useState<LimitFormErrors>({});
	const [, startTransition] = useTransition();
	const amountMask = useMoneyMask(
		limit ? amountToInput(limit.amountCents) : "",
	);
	const categoryItems = [
		{ value: ALL_EXPENSES, label: "Todas as despesas" },
		...options.categories.map((category) => ({
			value: category.id,
			label: category.name,
		})),
	];
	const alertItems = alertOptions.map((value) => ({
		value: String(value),
		label:
			value === 100 ? "Só quando passar do limite" : `Ao chegar em ${value}%`,
	}));

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const result = parseLimitForm(
			Object.fromEntries(new FormData(event.currentTarget)),
		);
		if (!result.success) {
			setErrors(result.errors);
			return;
		}
		setErrors({});
		const per = result.data.period === "weekly" ? "por semana" : "por mês";
		const raw = Object.fromEntries(new FormData(event.currentTarget));
		const data = result.data;
		startTransition(async () => {
			const response = await saveLimitAction(raw, limit?.id);
			if (!response.ok) {
				setErrors(response.errors);
				if (response.errors.form) toast.error(response.errors.form);
				return;
			}
			toast.success(limit ? "Limite atualizado" : "Limite criado", {
				description: `${data.name}: ${formatBRL(data.amountCents)} ${per}`,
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
						placeholder="Ex.: Restaurante e delivery"
						defaultValue={limit?.name}
						aria-invalid={Boolean(errors.name) || undefined}
					/>
					<FieldError>{errors.name}</FieldError>
				</Field>

				<Field data-invalid={Boolean(errors.amount) || undefined}>
					<FieldLabel htmlFor={`${id}-amount`}>
						Quanto quer gastar no máximo
					</FieldLabel>
					<InputGroup>
						<InputGroupAddon>
							<InputGroupText>R$</InputGroupText>
						</InputGroupAddon>
						<InputGroupInput
							id={`${id}-amount`}
							name="amount"
							autoComplete="off"
							placeholder="0,00"
							{...amountMask}
							aria-invalid={Boolean(errors.amount) || undefined}
						/>
					</InputGroup>
					<FieldError>{errors.amount}</FieldError>
				</Field>

				<Field>
					<FieldLabel id={`${id}-period-label`}>A cada</FieldLabel>
					<input type="hidden" name="period" value={period} />
					<ToggleGroup
						aria-labelledby={`${id}-period-label`}
						variant="outline"
						value={[period]}
						onValueChange={(value) => {
							if (value[0]) setPeriod(value[0] as LimitPeriod);
						}}
					>
						<ToggleGroupItem value="weekly" className="flex-1">
							{limitPeriodLabels.weekly}
						</ToggleGroupItem>
						<ToggleGroupItem value="monthly" className="flex-1">
							{limitPeriodLabels.monthly}
						</ToggleGroupItem>
					</ToggleGroup>
					<FieldDescription>
						{period === "weekly"
							? "Recomeça toda segunda-feira."
							: "Recomeça todo dia 1º."}
					</FieldDescription>
				</Field>

				<Field>
					<FieldLabel id={`${id}-category-label`}>Em quê</FieldLabel>
					<Select
						name="categoryId"
						items={categoryItems}
						defaultValue={
							limit ? (limit.category?.id ?? ALL_EXPENSES) : ALL_EXPENSES
						}
					>
						<SelectTrigger
							className="w-full"
							aria-labelledby={`${id}-category-label`}
						>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{categoryItems.map((item) => (
								<SelectItem key={item.value} value={item.value}>
									{item.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</Field>

				<Field data-invalid={Boolean(errors.alertAtPercent) || undefined}>
					<FieldLabel id={`${id}-alert-label`}>Me avise</FieldLabel>
					<Select
						name="alertAtPercent"
						items={alertItems}
						defaultValue={String(limit?.alertAtPercent ?? 80)}
					>
						<SelectTrigger
							className="w-full"
							aria-labelledby={`${id}-alert-label`}
						>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{alertItems.map((item) => (
								<SelectItem key={item.value} value={item.value}>
									{item.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					<FieldDescription>
						Também avisamos sempre que passar do limite.
					</FieldDescription>
					<FieldError>{errors.alertAtPercent}</FieldError>
				</Field>
			</FieldGroup>
		</form>
	);
}
