import { describe, expect, it } from "vitest";
import {
	parseAlertSettings,
	parseChangePassword,
	parsePreferences,
	parseProfile,
} from "~/features/settings/schemas/settings-schemas";

describe("parseProfile", () => {
	it("limpa espaços do nome e exige um nome", () => {
		expect(parseProfile({ name: "  Vinícius  " })).toEqual({
			success: true,
			data: { name: "Vinícius" },
		});
		expect(parseProfile({ name: " " }).success).toBe(false);
	});
});

describe("parsePreferences", () => {
	it("converte o início da semana para número (0 domingo, 1 segunda)", () => {
		expect(parsePreferences({ weekStartsOn: "0" })).toEqual({
			success: true,
			data: { weekStartsOn: 0 },
		});
		expect(parsePreferences({ weekStartsOn: "3" }).success).toBe(false);
	});
});

describe("parseAlertSettings", () => {
	it("lê os switches e o percentual de alerta", () => {
		expect(
			parseAlertSettings({ limitAlerts: "on", alertAtPercent: "90" }),
		).toEqual({
			success: true,
			data: { limitAlerts: true, alertAtPercent: 90, weeklySummary: false },
		});
	});

	it("recusa percentual fora das opções", () => {
		expect(parseAlertSettings({ alertAtPercent: "35" }).success).toBe(false);
	});
});

describe("parseChangePassword", () => {
	const base = {
		currentPassword: "antiga123",
		newPassword: "nova-senha-1",
		confirmPassword: "nova-senha-1",
	};

	it("aceita a troca e mantém a opção de sair dos outros aparelhos", () => {
		expect(parseChangePassword({ ...base, revokeOtherSessions: "on" })).toEqual(
			{
				success: true,
				data: {
					currentPassword: "antiga123",
					newPassword: "nova-senha-1",
					revokeOtherSessions: true,
				},
			},
		);
	});

	it("mostra todos os erros de uma vez", () => {
		const result = parseChangePassword({
			currentPassword: "",
			newPassword: "curta",
			confirmPassword: "x",
		});
		expect(result.success).toBe(false);
		if (result.success) return;
		expect(Object.keys(result.errors).sort()).toEqual([
			"confirmPassword",
			"currentPassword",
			"newPassword",
		]);
	});

	it("a nova senha precisa ser diferente da atual", () => {
		const result = parseChangePassword({
			currentPassword: "mesma-senha",
			newPassword: "mesma-senha",
			confirmPassword: "mesma-senha",
		});
		expect(result.success || result.errors.newPassword).toBe(
			"Escolha uma senha diferente da atual",
		);
	});
});
