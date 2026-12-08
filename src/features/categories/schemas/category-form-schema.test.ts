import { describe, expect, it } from "vitest";
import { parseCategoryForm } from "~/features/categories/schemas/category-form-schema";

describe("parseCategoryForm", () => {
	it("aceita nome, tipo e ícone válidos", () => {
		expect(
			parseCategoryForm({
				name: "  Pets ",
				kind: "expense",
				icon: "paw-print",
			}),
		).toEqual({
			success: true,
			data: { name: "Pets", kind: "expense", icon: "paw-print" },
		});
	});

	it("mostra todos os erros juntos", () => {
		const result = parseCategoryForm({
			name: "",
			kind: "expense",
			icon: "nao-existe",
		});
		expect(result).toEqual({
			success: false,
			errors: { name: "Dê um nome à categoria", icon: "Escolha um ícone" },
		});
	});

	it("limita o nome a 30 caracteres", () => {
		const result = parseCategoryForm({
			name: "x".repeat(31),
			kind: "income",
			icon: "banknote",
		});
		expect(result.success ? null : result.errors.name).toBe(
			"Use até 30 caracteres",
		);
	});
});
