"use client";

import { useQueryStates } from "nuqs";
import type { ReactNode } from "react";
import {
	type SettingsTab,
	settingsSearchParams,
} from "~/features/settings/search-params";
import {
	BellIcon,
	type LucideIcon,
	ShieldCheckIcon,
	SlidersHorizontalIcon,
	UserRoundIcon,
} from "~/shared/components/icons";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "~/shared/components/ui/tabs";

const tabs: { value: SettingsTab; label: string; icon: LucideIcon }[] = [
	{ value: "perfil", label: "Perfil", icon: UserRoundIcon },
	{ value: "preferencias", label: "Preferências", icon: SlidersHorizontalIcon },
	{ value: "alertas", label: "Alertas", icon: BellIcon },
	{ value: "seguranca", label: "Segurança", icon: ShieldCheckIcon },
];

/** Abas de Configurações sincronizadas com `?aba=`; o conteúdo vem pronto do servidor. */
export function SettingsTabs({
	panels,
}: {
	panels: Record<SettingsTab, ReactNode>;
}) {
	const [{ aba }, setParams] = useQueryStates(settingsSearchParams, {
		scroll: false,
	});
	return (
		<Tabs
			value={aba}
			onValueChange={(value) => setParams({ aba: value as SettingsTab })}
			className="gap-6"
		>
			<TabsList
				variant="line"
				className="h-11 max-w-full justify-start overflow-x-auto overflow-y-hidden"
			>
				{tabs.map((tab) => (
					<TabsTrigger key={tab.value} value={tab.value} className="gap-2 px-3">
						<tab.icon />
						{tab.label}
					</TabsTrigger>
				))}
			</TabsList>
			{tabs.map((tab) => (
				<TabsContent
					key={tab.value}
					value={tab.value}
					className="flex flex-col gap-4"
				>
					{panels[tab.value]}
				</TabsContent>
			))}
		</Tabs>
	);
}
