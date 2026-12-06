import { createLoader, parseAsStringLiteral } from "nuqs/server";

export const limitPeriodOptions = ["todos", "semanal", "mensal"] as const;

/** Filtro de período da tela de limites (`?periodo=`). */
export const limitsSearchParams = {
	periodo: parseAsStringLiteral(limitPeriodOptions).withDefault("todos"),
};

export const loadLimitsSearchParams = createLoader(limitsSearchParams);
