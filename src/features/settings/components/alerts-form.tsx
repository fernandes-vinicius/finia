"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { saveAlertSettingsAction } from "~/features/settings/actions/settings-actions";
import { alertPercentOptions } from "~/features/settings/schemas/settings-schemas";
import type { UserPreferences } from "~/features/settings/types/settings-types";
import { Button } from "~/shared/components/ui/button";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldGroup,
	FieldLabel,
	FieldSeparator,
} from "~/shared/components/ui/field";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/shared/components/ui/select";
import { Switch } from "~/shared/components/ui/switch";

const percentItems = alertPercentOptions.map((value) => ({
	value: String(value),
	label:
		value === 100 ? "Só quando passar do limite" : `Ao chegar em ${value}%`,
}));

/** Avisos dos limites de gasto e resumo semanal. */
export function AlertsForm({ preferences }: { preferences: UserPreferences }) {
	const [limitAlerts, setLimitAlerts] = useState(preferences.limitAlerts);
	const [weeklySummary, setWeeklySummary] = useState(preferences.weeklySummary);
	const [alertAtPercent, setAlertAtPercent] = useState(
		String(preferences.alertAtPercent),
	);
	const [isPending, startTransition] = useTransition();

	const save = () =>
		startTransition(async () => {
			const result = await saveAlertSettingsAction({
				limitAlerts: limitAlerts ? "on" : "",
				weeklySummary: weeklySummary ? "on" : "",
				alertAtPercent,
			});
			if (result.ok) toast.success("Alertas salvos");
			else
				toast.error(Object.values(result.errors)[0] ?? "Não deu para salvar.");
		});

	return (
		<div className="flex flex-col gap-6">
			<FieldGroup>
				<Field orientation="horizontal">
					<FieldContent>
						<FieldLabel htmlFor="limit-alerts">
							Avisos dos limites de gasto
						</FieldLabel>
						<FieldDescription>
							Avisamos quando um limite estiver perto do fim e quando passar.
						</FieldDescription>
					</FieldContent>
					<Switch
						id="limit-alerts"
						checked={limitAlerts}
						onCheckedChange={setLimitAlerts}
					/>
				</Field>
				<Field data-disabled={!limitAlerts || undefined}>
					<FieldLabel id="alert-percent-label">
						Para limites novos, avisar
					</FieldLabel>
					<Select
						items={percentItems}
						value={alertAtPercent}
						onValueChange={(value) => setAlertAtPercent(String(value))}
						disabled={!limitAlerts}
					>
						<SelectTrigger
							className="w-full md:w-80"
							aria-labelledby="alert-percent-label"
						>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{percentItems.map((item) => (
								<SelectItem key={item.value} value={item.value}>
									{item.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					<FieldDescription>
						Você pode mudar em cada limite depois.
					</FieldDescription>
				</Field>
				<FieldSeparator />
				<Field orientation="horizontal">
					<FieldContent>
						<FieldLabel htmlFor="weekly-summary">Resumo da semana</FieldLabel>
						<FieldDescription>
							Toda segunda, um resumo do que entrou, saiu e como ficaram os
							limites.
						</FieldDescription>
					</FieldContent>
					<Switch
						id="weekly-summary"
						checked={weeklySummary}
						onCheckedChange={setWeeklySummary}
					/>
				</Field>
			</FieldGroup>
			<Button
				size="xl"
				className="self-end"
				disabled={isPending}
				onClick={save}
			>
				{isPending ? "Salvando…" : "Salvar alertas"}
			</Button>
		</div>
	);
}
