import { describe, expect, it } from "vitest";
import {
	formatBRL,
	maskMoneyInput,
	parseMoneyInput,
	parseSignedMoneyInput,
	sumCents,
} from "~/shared/lib/money";

describe("formatBRL", () => {
	it("formata centavos como moeda brasileira", () => {
		expect(formatBRL(123456)).toBe("R$ 1.234,56");
		expect(formatBRL(0)).toBe("R$ 0,00");
		expect(formatBRL(5)).toBe("R$ 0,05");
	});

	it("mostra o sinal quando pedido", () => {
		expect(formatBRL(1000, { sign: "positive" })).toBe("+ R$ 10,00");
		expect(formatBRL(1000, { sign: "negative" })).toBe("− R$ 10,00");
	});

	it("formata valores negativos com sinal", () => {
		expect(formatBRL(-2500)).toBe("− R$ 25,00");
	});
});

describe("parseMoneyInput", () => {
	it("aceita o formato brasileiro", () => {
		expect(parseMoneyInput("1.234,56")).toBe(123456);
		expect(parseMoneyInput("R$ 10,5")).toBe(1050);
		expect(parseMoneyInput("100")).toBe(10000);
	});

	it("aceita ponto como separador decimal quando não há vírgula", () => {
		expect(parseMoneyInput("12.34")).toBe(1234);
	});

	it("evita erro de ponto flutuante", () => {
		expect(parseMoneyInput("0,29")).toBe(29);
		expect(parseMoneyInput("1.000.000,01")).toBe(100000001);
	});

	it("retorna null para entrada inválida ou vazia", () => {
		expect(parseMoneyInput("")).toBeNull();
		expect(parseMoneyInput("abc")).toBeNull();
		expect(parseMoneyInput("1,2,3")).toBeNull();
	});
});

describe("sumCents", () => {
	it("soma uma lista de centavos", () => {
		expect(sumCents([10, 20, 30])).toBe(60);
		expect(sumCents([])).toBe(0);
	});
});

describe("maskMoneyInput", () => {
	it("formata enquanto digita, enchendo os centavos primeiro", () => {
		expect(maskMoneyInput("")).toBe("");
		expect(maskMoneyInput("4")).toBe("0,04");
		expect(maskMoneyInput("45")).toBe("0,45");
		expect(maskMoneyInput("450")).toBe("4,50");
		expect(maskMoneyInput("123456")).toBe("1.234,56");
	});

	it("ignora o que não é número e zeros à esquerda", () => {
		expect(maskMoneyInput("abc12")).toBe("0,12");
		expect(maskMoneyInput("0,00012")).toBe("0,12");
		expect(maskMoneyInput("1.234,567")).toBe("12.345,67");
		expect(maskMoneyInput("0,00")).toBe("");
	});

	it("aceita sinal negativo só quando permitido", () => {
		expect(maskMoneyInput("-450", { allowNegative: true })).toBe("-4,50");
		expect(maskMoneyInput("-450")).toBe("4,50");
		expect(maskMoneyInput("-", { allowNegative: true })).toBe("-");
	});

	it("o resultado volta a virar centavos com parseMoneyInput", () => {
		expect(parseMoneyInput(maskMoneyInput("123456"))).toBe(123456);
	});
});

describe("parseSignedMoneyInput", () => {
	it("aceita valores positivos e negativos", () => {
		expect(parseSignedMoneyInput("1.500,00")).toBe(150000);
		expect(parseSignedMoneyInput("-25,50")).toBe(-2550);
		expect(parseSignedMoneyInput(" -0,05 ")).toBe(-5);
	});

	it("devolve null para vazio ou inválido", () => {
		expect(parseSignedMoneyInput("")).toBeNull();
		expect(parseSignedMoneyInput("-")).toBeNull();
		expect(parseSignedMoneyInput("abc")).toBeNull();
	});
});
