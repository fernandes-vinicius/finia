import { describe, expect, it } from "vitest";
import {
	addDays,
	addInterval,
	daysBetween,
	formatDateLabel,
	formatDayMonth,
	formatMonthLabel,
	formatMonthName,
	formatMonthShort,
	formatWeekdayShort,
	isDateInRange,
	isMonthKey,
	monthRange,
	shiftMonth,
	todayKey,
	toMonthKey,
	weekRange,
} from "~/shared/lib/dates";

describe("todayKey", () => {
	it("usa o fuso de São Paulo", () => {
		// 02:00 UTC de 1º/jan = 23:00 de 31/dez em São Paulo
		expect(todayKey(new Date("2027-01-01T02:00:00Z"))).toBe("2026-12-31");
		expect(todayKey(new Date("2026-12-06T15:00:00Z"))).toBe("2026-12-06");
	});
});

describe("month keys", () => {
	it("extrai o mês de uma data", () => {
		expect(toMonthKey("2026-12-25")).toBe("2026-12");
	});

	it("valida o formato", () => {
		expect(isMonthKey("2026-12")).toBe(true);
		expect(isMonthKey("2026-13")).toBe(false);
		expect(isMonthKey("dez")).toBe(false);
	});

	it("navega entre meses atravessando o ano", () => {
		expect(shiftMonth("2026-12", 1)).toBe("2027-01");
		expect(shiftMonth("2026-01", -1)).toBe("2025-12");
		expect(shiftMonth("2026-05", 0)).toBe("2026-05");
	});

	it("calcula o intervalo do mês", () => {
		expect(monthRange("2026-02")).toEqual({
			start: "2026-02-01",
			end: "2026-02-28",
		});
		expect(monthRange("2028-02").end).toBe("2028-02-29");
	});

	it("gera o rótulo do mês em português", () => {
		expect(formatMonthLabel("2026-12")).toBe("Dezembro 2026");
	});
});

describe("weekRange", () => {
	it("começa na segunda-feira por padrão", () => {
		// 2026-12-06 é domingo
		expect(weekRange("2026-12-06")).toEqual({
			start: "2026-11-30",
			end: "2026-12-06",
		});
		expect(weekRange("2026-12-07")).toEqual({
			start: "2026-12-07",
			end: "2026-12-13",
		});
	});

	it("aceita a semana começando no domingo", () => {
		expect(weekRange("2026-12-09", 0)).toEqual({
			start: "2026-12-06",
			end: "2026-12-12",
		});
	});
});

describe("addDays / isDateInRange", () => {
	it("soma dias atravessando o mês", () => {
		expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
		expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
	});

	it("verifica se a data está no intervalo (inclusivo)", () => {
		const range = { start: "2026-12-01", end: "2026-12-31" };
		expect(isDateInRange("2026-12-01", range)).toBe(true);
		expect(isDateInRange("2026-12-31", range)).toBe(true);
		expect(isDateInRange("2027-01-01", range)).toBe(false);
	});
});

describe("formatDateLabel", () => {
	it("usa Hoje/Ontem quando aplicável", () => {
		expect(formatDateLabel("2026-12-06", "2026-12-06")).toBe("Hoje");
		expect(formatDateLabel("2026-12-05", "2026-12-06")).toBe("Ontem");
	});

	it("usa dia da semana e data nos demais casos", () => {
		expect(formatDateLabel("2026-12-25", "2026-12-06")).toBe(
			"Sexta, 25 de dezembro",
		);
	});
});

describe("daysBetween / formatWeekdayShort / formatDayMonth", () => {
	it("conta dias corridos", () => {
		expect(daysBetween("2026-12-09", "2026-12-13")).toBe(4);
		expect(daysBetween("2026-12-31", "2027-01-01")).toBe(1);
	});

	it("formata dia da semana curto e dia/mês", () => {
		expect(formatWeekdayShort("2026-12-09")).toBe("Qua");
		expect(formatDayMonth("2026-12-09")).toBe("9 dez");
	});
});

describe("formatMonthName / formatMonthShort", () => {
	it("nome do mês em minúsculas", () => {
		expect(formatMonthName("2026-11")).toBe("novembro");
		expect(formatMonthShort("2026-11")).toBe("nov");
	});
});

describe("addInterval", () => {
	it("soma dias, semanas, meses e anos", () => {
		expect(addInterval("2026-12-10", "days", 3)).toBe("2026-12-13");
		expect(addInterval("2026-12-10", "weeks", 2)).toBe("2026-12-24");
		expect(addInterval("2026-12-10", "months", 2)).toBe("2027-02-10");
		expect(addInterval("2026-12-10", "years", 1)).toBe("2027-12-10");
	});

	it("no fim do mês, cai no último dia do mês de destino", () => {
		expect(addInterval("2027-01-31", "months", 1)).toBe("2027-02-28");
		expect(addInterval("2028-01-31", "months", 1)).toBe("2028-02-29");
		expect(addInterval("2028-02-29", "years", 1)).toBe("2029-02-28");
	});
});
