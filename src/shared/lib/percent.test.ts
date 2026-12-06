import { describe, expect, it } from "vitest";
import { formatPercentChange, percentChange } from "~/shared/lib/percent";

describe("percentChange", () => {
	it("calcula a variação em relação ao valor anterior", () => {
		expect(percentChange(11000, 10000)).toBeCloseTo(10);
		expect(percentChange(8450, 10000)).toBeCloseTo(-15.5);
	});

	it("retorna null sem base de comparação", () => {
		expect(percentChange(500, 0)).toBeNull();
	});
});

describe("formatPercentChange", () => {
	it("usa vírgula e uma casa decimal", () => {
		expect(formatPercentChange(5.123)).toBe("5,1%");
		expect(formatPercentChange(-15.5)).toBe("15,5%");
	});
});
