import { describe, expect, it } from "vitest";
import {
	fixedDateForMonth,
	fixedRuleOptions,
	nthWeekdayOfMonth,
	parseFixedRule,
} from "~/features/transactions/utils/fixed-rule";

describe("nthWeekdayOfMonth", () => {
	it("acha a N-ésima ocorrência do dia da semana", () => {
		// Dezembro/2026 começa numa terça (01/12).
		expect(nthWeekdayOfMonth("2026-12", 1, 2)).toBe("2026-12-01");
		expect(nthWeekdayOfMonth("2026-12", 2, 3)).toBe("2026-12-09");
		expect(nthWeekdayOfMonth("2026-12", 4, 0)).toBe("2026-12-27");
	});

	it("-1 é a última ocorrência do mês", () => {
		expect(nthWeekdayOfMonth("2026-12", -1, 3)).toBe("2026-12-30");
		expect(nthWeekdayOfMonth("2027-02", -1, 3)).toBe("2027-02-24");
	});
});

describe("parseFixedRule", () => {
	it("aceita dia do mês e dia da semana", () => {
		expect(parseFixedRule("day")).toEqual({ kind: "day" });
		expect(parseFixedRule("weekday:-1:3")).toEqual({
			kind: "weekday",
			ordinal: -1,
			weekday: 3,
		});
		expect(parseFixedRule("weekday:2:0")).toEqual({
			kind: "weekday",
			ordinal: 2,
			weekday: 0,
		});
	});

	it("recusa regras inválidas", () => {
		for (const value of [
			"",
			"weekday:5:3",
			"weekday:1:7",
			"weekday:0:1",
			"semana",
			null,
		]) {
			expect(parseFixedRule(value)).toBeNull();
		}
	});
});

describe("fixedRuleOptions", () => {
	it("dia 30/12/2026 (quarta): dia do mês ou última quarta", () => {
		expect(fixedRuleOptions("2026-12-30")).toEqual([
			{ value: "day", label: "Todo dia 30" },
			{ value: "weekday:-1:3", label: "Toda última quarta-feira" },
		]);
	});

	it("dia 09/12/2026: segunda quarta-feira", () => {
		expect(fixedRuleOptions("2026-12-09")).toEqual([
			{ value: "day", label: "Todo dia 9" },
			{ value: "weekday:2:3", label: "Toda 2ª quarta-feira" },
		]);
	});

	it("dia 27/12/2026 (domingo): 4º domingo e também o último", () => {
		expect(fixedRuleOptions("2026-12-27")).toEqual([
			{ value: "day", label: "Todo dia 27" },
			{ value: "weekday:4:0", label: "Todo 4º domingo" },
			{ value: "weekday:-1:0", label: "Todo último domingo" },
		]);
	});
});

describe("fixedDateForMonth", () => {
	it("dia do mês: mesmo dia, limitado ao fim do mês", () => {
		expect(fixedDateForMonth("2027-01-31", null, "2027-02")).toBe("2027-02-28");
		expect(fixedDateForMonth("2026-12-10", "day", "2027-03")).toBe(
			"2027-03-10",
		);
	});

	it("dia da semana: segue a regra em cada mês", () => {
		expect(fixedDateForMonth("2026-12-30", "weekday:-1:3", "2027-01")).toBe(
			"2027-01-27",
		);
		expect(fixedDateForMonth("2026-12-09", "weekday:2:3", "2027-01")).toBe(
			"2027-01-13",
		);
	});
});
