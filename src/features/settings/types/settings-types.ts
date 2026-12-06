export type UserPreferences = {
	weekStartsOn: 0 | 1;
	limitAlerts: boolean;
	alertAtPercent: number;
	weeklySummary: boolean;
};

export type ActiveSession = {
	id: string;
	token: string;
	userAgent: string | null;
	ipAddress: string | null;
	createdAt: string;
	updatedAt: string;
	isCurrent: boolean;
};

/** Resposta padrão das Server Actions de configurações. */
export type ActionResult =
	| { ok: true }
	| { ok: false; errors: Partial<Record<string, string>> };
