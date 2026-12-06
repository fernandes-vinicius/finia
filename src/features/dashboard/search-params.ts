import { createLoader, parseAsString } from "nuqs/server";

/** Estado do dashboard na URL: só o mês (`yyyy-MM`; vazio = mês atual). */
export const dashboardSearchParams = {
	mes: parseAsString.withDefault(""),
};

export const loadDashboardSearchParams = createLoader(dashboardSearchParams);
