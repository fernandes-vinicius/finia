import { createLoader, parseAsStringLiteral } from "nuqs/server";

export const settingsTabs = [
	"perfil",
	"preferencias",
	"alertas",
	"seguranca",
] as const;
export type SettingsTab = (typeof settingsTabs)[number];

/** Aba aberta em Configurações (`?aba=`). */
export const settingsSearchParams = {
	aba: parseAsStringLiteral(settingsTabs).withDefault("perfil"),
};

export const loadSettingsSearchParams = createLoader(settingsSearchParams);
