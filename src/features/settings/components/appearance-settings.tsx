"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import {
	type LucideIcon,
	MonitorIcon,
	MoonIcon,
	SunIcon,
} from "~/shared/components/icons";
import {
	ToggleGroup,
	ToggleGroupItem,
} from "~/shared/components/ui/toggle-group";

const options: { value: string; label: string; icon: LucideIcon }[] = [
	{ value: "light", label: "Claro", icon: SunIcon },
	{ value: "dark", label: "Escuro", icon: MoonIcon },
	{ value: "system", label: "Igual ao aparelho", icon: MonitorIcon },
];

/** Tema do app (fica salvo neste navegador). */
export function AppearanceSettings() {
	const { theme, setTheme } = useTheme();
	// O tema só é conhecido no navegador: evita marcar a opção errada no HTML do servidor.
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);

	return (
		<ToggleGroup
			aria-label="Tema"
			variant="outline"
			className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3"
			value={mounted && theme ? [theme] : []}
			onValueChange={(value) => {
				if (value[0]) setTheme(value[0]);
			}}
		>
			{options.map((option) => (
				<ToggleGroupItem
					key={option.value}
					value={option.value}
					className="h-auto flex-col items-start gap-3 rounded-xl p-4 text-left aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:text-accent-foreground"
				>
					<option.icon className="size-5" />
					<span className="font-medium">{option.label}</span>
				</ToggleGroupItem>
			))}
		</ToggleGroup>
	);
}
