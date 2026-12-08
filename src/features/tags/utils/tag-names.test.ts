import { describe, expect, it } from "vitest";
import {
	MAX_TAG_LENGTH,
	MAX_TAGS,
	normalizeTagName,
	parseTagNames,
} from "~/features/tags/utils/tag-names";

describe("normalizeTagName", () => {
	it("tira espaços extras e o # do começo", () => {
		expect(normalizeTagName("  #viagem   praia ")).toBe("viagem praia");
	});

	it("corta no tamanho máximo", () => {
		expect(normalizeTagName("a".repeat(50))).toHaveLength(MAX_TAG_LENGTH);
	});
});

describe("parseTagNames", () => {
	it("lê a lista enviada pelo formulário (JSON)", () => {
		expect(parseTagNames('["Viagem","Trabalho"]')).toEqual([
			"Viagem",
			"Trabalho",
		]);
	});

	it("remove vazias e repetidas sem diferenciar maiúsculas", () => {
		expect(parseTagNames('["Viagem"," ","viagem","#Casa"]')).toEqual([
			"Viagem",
			"Casa",
		]);
	});

	it("vazio ou inválido vira lista vazia", () => {
		expect(parseTagNames("")).toEqual([]);
		expect(parseTagNames("{oops")).toEqual([]);
		expect(parseTagNames('"texto"')).toEqual([]);
	});

	it(`guarda no máximo ${MAX_TAGS}`, () => {
		const many = JSON.stringify(Array.from({ length: 15 }, (_, i) => `t${i}`));
		expect(parseTagNames(many)).toHaveLength(MAX_TAGS);
	});
});
