"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { savePreferencesAction } from "~/features/settings/actions/settings-actions";
import type { UserPreferences } from "~/features/settings/types/settings-types";
import { Button } from "~/shared/components/ui/button";
import {
	Field,
	FieldDescription,
	FieldGroup,
	FieldLabel,
} from "~/shared/components/ui/field";
import { Input } from "~/shared/components/ui/input";
import {
	ToggleGroup,
	ToggleGroupItem,
} from "~/shared/components/ui/toggle-group";

const weekOptions = [
	{ value: "1", label: "Segunda-feira" },
	{ value: "0", label: "Domingo" },
];

/** Início da semana (usado nos limites semanais e no gráfico da semana) e moeda. */
export function PreferencesForm({
	preferences,
}: {
	preferences: UserPreferences;
}) {
	const [weekStartsOn, setWeekStartsOn] = useState(
		String(preferences.weekStartsOn),
	);
	const [isPending, startTransition] = useTransition();

	const save = () =>
		startTransition(async () => {
			const result = await savePreferencesAction({ weekStartsOn });
			if (result.ok) toast.success("Preferências salvas");
			else
				toast.error(Object.values(result.errors)[0] ?? "Não deu para salvar.");
		});

	return (
		<div className="flex flex-col gap-6">
			<FieldGroup className="grid grid-cols-1 gap-6 md:grid-cols-2">
				<Field>
					<FieldLabel id="week-start-label">A semana começa na</FieldLabel>
					<ToggleGroup
						aria-labelledby="week-start-label"
						variant="outline"
						className="w-full"
						value={[weekStartsOn]}
						onValueChange={(value) => {
							if (value[0]) setWeekStartsOn(value[0]);
						}}
					>
						{weekOptions.map((option) => (
							<ToggleGroupItem
								key={option.value}
								value={option.value}
								className="h-11 flex-1 rounded-full aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:text-accent-foreground"
							>
								{option.label}
							</ToggleGroupItem>
						))}
					</ToggleGroup>
					<FieldDescription>
						Vale para os limites semanais e o gráfico da semana.
					</FieldDescription>
				</Field>
				<Field>
					<FieldLabel htmlFor="currency">Moeda</FieldLabel>
					<Input
						id="currency"
						value="Real brasileiro (R$)"
						readOnly
						aria-readonly
					/>
					<FieldDescription>
						Outras moedas ainda não estão disponíveis.
					</FieldDescription>
				</Field>
			</FieldGroup>
			<Button
				size="xl"
				className="self-end"
				disabled={isPending}
				onClick={save}
			>
				{isPending ? "Salvando…" : "Salvar preferências"}
			</Button>
		</div>
	);
}
