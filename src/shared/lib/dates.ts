/**
 * Datas do domínio são strings `yyyy-MM-dd` (dia civil, sem fuso) e meses são
 * `yyyy-MM`. O "hoje" é sempre calculado no fuso de São Paulo.
 */

export type DateKey = string;
export type MonthKey = string;
export type DateRange = { start: DateKey; end: DateKey };
/** 0 = domingo, 1 = segunda. */
export type WeekStart = 0 | 1;

export const APP_TIME_ZONE = "America/Sao_Paulo";

const MONTH_NAMES = [
	"Janeiro",
	"Fevereiro",
	"Março",
	"Abril",
	"Maio",
	"Junho",
	"Julho",
	"Agosto",
	"Setembro",
	"Outubro",
	"Novembro",
	"Dezembro",
];

const WEEKDAY_NAMES = [
	"Domingo",
	"Segunda",
	"Terça",
	"Quarta",
	"Quinta",
	"Sexta",
	"Sábado",
];

const pad = (value: number) => String(value).padStart(2, "0");

function toUtcDate(key: DateKey): Date {
	const [year, month, day] = key.split("-").map(Number);
	return new Date(Date.UTC(year, month - 1, day));
}

function fromUtcDate(date: Date): DateKey {
	return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function todayKey(now: Date = new Date()): DateKey {
	// en-CA formata como yyyy-MM-dd
	return new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE }).format(
		now,
	);
}

export function addDays(key: DateKey, days: number): DateKey {
	const date = toUtcDate(key);
	date.setUTCDate(date.getUTCDate() + days);
	return fromUtcDate(date);
}

export function toMonthKey(key: DateKey): MonthKey {
	return key.slice(0, 7);
}

export function currentMonthKey(now: Date = new Date()): MonthKey {
	return toMonthKey(todayKey(now));
}

export function isMonthKey(value: string): value is MonthKey {
	const match = /^(\d{4})-(\d{2})$/.exec(value);
	if (!match) return false;
	const month = Number(match[2]);
	return month >= 1 && month <= 12;
}

export function shiftMonth(month: MonthKey, delta: number): MonthKey {
	const [year, monthIndex] = month.split("-").map(Number);
	const date = new Date(Date.UTC(year, monthIndex - 1 + delta, 1));
	return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`;
}

export function monthRange(month: MonthKey): DateRange {
	const start = `${month}-01`;
	const end = addDays(`${shiftMonth(month, 1)}-01`, -1);
	return { start, end };
}

export function weekRange(
	key: DateKey,
	weekStartsOn: WeekStart = 1,
): DateRange {
	const weekday = toUtcDate(key).getUTCDay();
	const offset = (weekday - weekStartsOn + 7) % 7;
	const start = addDays(key, -offset);
	return { start, end: addDays(start, 6) };
}

export function isDateInRange(key: DateKey, range: DateRange): boolean {
	return key >= range.start && key <= range.end;
}

export function formatMonthLabel(month: MonthKey): string {
	const [year, monthIndex] = month.split("-").map(Number);
	return `${MONTH_NAMES[monthIndex - 1]} ${year}`;
}

/** "Hoje", "Ontem" ou "Sexta, 25 de dezembro". */
export function formatDateLabel(key: DateKey, today: DateKey): string {
	if (key === today) return "Hoje";
	if (key === addDays(today, -1)) return "Ontem";
	const date = toUtcDate(key);
	const weekday = WEEKDAY_NAMES[date.getUTCDay()];
	const month = MONTH_NAMES[date.getUTCMonth()].toLowerCase();
	return `${weekday}, ${date.getUTCDate()} de ${month}`;
}

/** "25/12/2026". */
export function formatShortDate(key: DateKey): string {
	const [year, month, day] = key.split("-");
	return `${day}/${month}/${year}`;
}

/** Dias corridos de `from` até `to` (negativo se `to` for antes). */
export function daysBetween(from: DateKey, to: DateKey): number {
	return Math.round(
		(toUtcDate(to).getTime() - toUtcDate(from).getTime()) / 86_400_000,
	);
}

const SHORT_WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

/** "Seg", "Ter"… */
export function formatWeekdayShort(key: DateKey): string {
	return SHORT_WEEKDAYS[toUtcDate(key).getUTCDay()];
}

/** "9 dez" */
export function formatDayMonth(key: DateKey): string {
	const date = toUtcDate(key);
	return `${date.getUTCDate()} ${MONTH_NAMES[date.getUTCMonth()].slice(0, 3).toLowerCase()}`;
}

/** "novembro" */
export function formatMonthName(month: MonthKey): string {
	return MONTH_NAMES[Number(month.slice(5, 7)) - 1].toLowerCase();
}

/** "nov" */
export function formatMonthShort(month: MonthKey): string {
	return formatMonthName(month).slice(0, 3);
}

export type IntervalUnit = "days" | "weeks" | "months" | "years";

/** Soma `count` intervalos; em meses/anos, o dia é limitado ao fim do mês de destino. */
export function addInterval(
	key: DateKey,
	unit: IntervalUnit,
	count: number,
): DateKey {
	if (unit === "days") return addDays(key, count);
	if (unit === "weeks") return addDays(key, count * 7);
	const [year, month, day] = key.split("-").map(Number);
	const totalMonths =
		year * 12 + (month - 1) + (unit === "years" ? count * 12 : count);
	const targetYear = Math.floor(totalMonths / 12);
	const targetMonth = (totalMonths % 12) + 1;
	const lastDay = Number(
		monthRange(`${targetYear}-${pad(targetMonth)}`).end.slice(-2),
	);
	return `${targetYear}-${pad(targetMonth)}-${pad(Math.min(day, lastDay))}`;
}

/** Dia civil → Date à meia-noite UTC (formato das colunas @db.Date). */
export function dateKeyToDate(key: DateKey): Date {
	return new Date(`${key}T00:00:00.000Z`);
}

/** Date de coluna @db.Date → dia civil. */
export function dateToDateKey(date: Date): DateKey {
	return date.toISOString().slice(0, 10);
}
