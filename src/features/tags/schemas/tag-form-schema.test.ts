import { describe, expect, it } from "vitest";
import { parseTagForm } from "~/features/tags/schemas/tag-form-schema";

describe("parseTagForm", () => {
	it("tira o # e os espaços sobrando", () => {
		expect(parseTagForm({ name: "  #viagem   praia " })).toEqual({
			success: true,
			data: { name: "viagem praia" },
		});
	});

	it("exige um nome", () => {
		expect(parseTagForm({ name: " # " })).toEqual({
			success: false,
			errors: { name: "Dê um nome à tag" },
		});
	});

	it("limita o nome a 30 caracteres", () => {
		const result = parseTagForm({ name: "x".repeat(31) });
		expect(result.success ? null : result.errors.name).toBe(
			"Use até 30 caracteres",
		);
	});
});
