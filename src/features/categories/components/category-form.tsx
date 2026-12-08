"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { saveCategoryAction } from "~/features/categories/actions/category-actions";
import {
	type CategoryFormErrors,
	parseCategoryForm,
} from "~/features/categories/schemas/category-form-schema";
import type {
	Category,
	CategoryIconName,
	CategoryKind,
} from "~/features/categories/types/category-types";
import {
	categoryIconLabels,
	categoryIconNames,
	categoryIcons,
} from "~/features/categories/utils/category-icons";
import { SegmentedControl } from "~/shared/components/segmented-control";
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
	ToggleGroup,
	ToggleGroupItem,
} from "~/shared/components/ui/toggle-group";
import { cn } from "~/shared/lib/utils";

type CategoryFormProps = {
	id: string;
	category: Category | null;
	initialKind: CategoryKind;
	onSaved: () => void;
};

const kindOptions = [
	{ value: "expense", label: "Despesa" },
	{ value: "income", label: "Receita" },
] as const;

export function CategoryForm({
	id,
	category,
	initialKind,
	onSaved,
}: CategoryFormProps) {
	const [kind, setKind] = useState<CategoryKind>(category?.kind ?? initialKind);
	const [icon, setIcon] = useState<CategoryIconName>(
		category?.icon ?? (initialKind === "income" ? "banknote" : "tags"),
	);
	const [errors, setErrors] = useState<CategoryFormErrors>({});
	const [, startTransition] = useTransition();
	const isEdit = Boolean(category);

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const raw = Object.fromEntries(new FormData(event.currentTarget));
		const result = parseCategoryForm(raw);
		if (!result.success) {
			setErrors(result.errors);
			return;
		}
		setErrors({});
		const name = result.data.name;
		startTransition(async () => {
			const response = await saveCategoryAction(raw, category?.id);
			if (!response.ok) {
				setErrors(response.errors);
				if (response.errors.form) toast.error(response.errors.form);
				return;
			}
			toast.success(isEdit ? "Categoria atualizada" : "Categoria criada", {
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
						placeholder={
							kind === "income"
								? "Ex.: Freelas, Aluguel recebido"
								: "Ex.: Pets, Viagens"
						}
						defaultValue={category?.name}
						aria-invalid={Boolean(errors.name) || undefined}
					/>
					<FieldError>{errors.name}</FieldError>
				</Field>

				<FieldSet>
					<FieldLegend variant="label">Tipo</FieldLegend>
					<input type="hidden" name="kind" value={kind} />
					{isEdit ? (
						<FieldDescription>
							{kind === "income" ? "Receita" : "Despesa"}. O tipo não muda
							depois de criada, porque as transações dependem dele.
						</FieldDescription>
					) : (
						<SegmentedControl
							label="Tipo"
							value={kind}
							options={kindOptions}
							onValueChange={setKind}
						/>
					)}
				</FieldSet>

				<FieldSet data-invalid={Boolean(errors.icon) || undefined}>
					<FieldLegend variant="label">Ícone</FieldLegend>
					<input type="hidden" name="icon" value={icon} />
					<ToggleGroup
						aria-label="Ícone"
						spacing={2}
						className="grid w-full grid-cols-6 sm:grid-cols-8"
						value={[icon]}
						onValueChange={(value) => {
							if (value[0]) setIcon(value[0] as CategoryIconName);
						}}
					>
						{categoryIconNames.map((name) => {
							const Icon = categoryIcons[name];
							return (
								<ToggleGroupItem
									key={name}
									value={name}
									aria-label={categoryIconLabels[name]}
									className={cn(
										"aspect-square h-auto w-full rounded-xl bg-muted text-muted-foreground [&_svg:not([class*='size-'])]:size-5",
										kind === "income"
											? "aria-pressed:bg-chart-1/15 aria-pressed:text-chart-4 aria-pressed:ring-2 aria-pressed:ring-chart-1"
											: "aria-pressed:bg-chart-3/15 aria-pressed:text-destructive aria-pressed:ring-2 aria-pressed:ring-chart-3",
									)}
								>
									<Icon aria-hidden="true" />
								</ToggleGroupItem>
							);
						})}
					</ToggleGroup>
					<FieldError>{errors.icon}</FieldError>
				</FieldSet>
			</FieldGroup>
		</form>
	);
}
