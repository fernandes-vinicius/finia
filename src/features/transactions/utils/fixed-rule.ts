import {
	addInterval,
	type DateKey,
	type MonthKey,
	monthRange,
	toMonthKey,
} from "~/shared/lib/dates";

/**
 * Como uma transação fixa se repete a cada mês:
 * - `day`: no mesmo dia do mês da data original (padrão);
 * - `weekday`: na N-ésima ocorrência (1–4, ou -1 = última) de um dia da semana (0 = domingo).
 * Gravada como texto: `"day"` ou `"weekday:<ordinal>:<diaDaSemana>"`.
 */
export type FixedRule =
	| { kind: "day" }
	| { kind: "weekday"; ordinal: WeekOrdinal; weekday: number };
export type WeekOrdinal = 1 | 2 | 3 | 4 | -1;

const WEEKDAY_RULE = /^weekday:(-1|[1-4]):([0-6])$/;

export function parseFixedRule(
	value: string | null | undefined,
): FixedRule | null {
	if (value === "day") return { kind: "day" };
	const match = WEEKDAY_RULE.exec(value ?? "");
	if (!match) return null;
	return {
		kind: "weekday",
		ordinal: Number(match[1]) as WeekOrdinal,
		weekday: Number(match[2]),
	};
}

const pad = (value: number) => String(value).padStart(2, "0");

function weekdayOf(key: DateKey): number {
	return new Date(`${key}T12:00:00Z`).getUTCDay();
}

/** N-ésima (ou última, com -1) ocorrência de um dia da semana no mês. */
export function nthWeekdayOfMonth(
	month: MonthKey,
	ordinal: WeekOrdinal,
	weekday: number,
): DateKey {
	const { start, end } = monthRange(month);
	if (ordinal === -1) {
		const lastDay = Number(end.slice(-2));
		const back = (weekdayOf(end) - weekday + 7) % 7;
		return `${month}-${pad(lastDay - back)}`;
	}
	const first = 1 + ((weekday - weekdayOf(start) + 7) % 7);
	return `${month}-${pad(first + (ordinal - 1) * 7)}`;
}

/** Data da fixa em um mês, conforme a regra (null/inválida = mesmo dia do mês). */
export function fixedDateForMonth(
	baseDate: DateKey,
	rule: string | null,
	month: MonthKey,
): DateKey {
	const parsed = parseFixedRule(rule);
	if (parsed?.kind === "weekday")
		return nthWeekdayOfMonth(month, parsed.ordinal, parsed.weekday);
	const [fromYear, fromMonth] = toMonthKey(baseDate).split("-").map(Number);
	const [toYear, toMonth] = month.split("-").map(Number);
	return addInterval(
		baseDate,
		"months",
		(toYear - fromYear) * 12 + (toMonth - fromMonth),
	);
}

const weekdayNames = [
	"domingo",
	"segunda-feira",
	"terça-feira",
	"quarta-feira",
	"quinta-feira",
	"sexta-feira",
	"sábado",
];

/** "Toda 2ª quarta-feira", "Todo último sábado" (sábado e domingo são masculinos). */
function weekdayRuleLabel(ordinal: WeekOrdinal, weekday: number): string {
	const masculine = weekday === 0 || weekday === 6;
	const every = masculine ? "Todo" : "Toda";
	const position =
		ordinal === -1 ? "último" : `${ordinal}${masculine ? "º" : "ª"}`;
	const last = masculine ? "último" : "última";
	return `${every} ${ordinal === -1 ? last : position} ${weekdayNames[weekday]}`;
}

/** Opções de repetição que fazem sentido para a data escolhida. */
export function fixedRuleOptions(
	date: DateKey,
): { value: string; label: string }[] {
	const day = Number(date.slice(-2));
	const weekday = weekdayOf(date);
	const lastDay = Number(monthRange(toMonthKey(date)).end.slice(-2));
	const ordinal = Math.ceil(day / 7);
	const options = [{ value: "day", label: `Todo dia ${day}` }];
	if (ordinal <= 4) {
		options.push({
			value: `weekday:${ordinal}:${weekday}`,
			label: weekdayRuleLabel(ordinal as WeekOrdinal, weekday),
		});
	}
	if (day + 7 > lastDay) {
		options.push({
			value: `weekday:-1:${weekday}`,
			label: weekdayRuleLabel(-1, weekday),
		});
	}
	return options;
}

/** A regra vale para a data? (a data original precisa cair na própria regra) */
export function isFixedRuleValidFor(rule: string, date: DateKey): boolean {
	return fixedRuleOptions(date).some((option) => option.value === rule);
}
