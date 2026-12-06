import type { Category } from "~/features/categories/types/category-types";
import type { DateRange } from "~/shared/lib/dates";

export type LimitPeriod = "weekly" | "monthly";

export type LimitStatus = "ok" | "warning" | "exceeded";

/** Ex.: "R$ 100 por semana com Restaurante". */
export type SpendingLimit = {
	id: string;
	name: string;
	amountCents: number;
	period: LimitPeriod;
	/** null = todas as despesas. */
	category: Category | null;
	/** Percentual a partir do qual avisamos "perto do limite". */
	alertAtPercent: number;
};

export type LimitProgress = {
	limit: SpendingLimit;
	range: DateRange;
	spentCents: number;
	remainingCents: number;
	percent: number;
	status: LimitStatus;
	daysLeft: number;
};
