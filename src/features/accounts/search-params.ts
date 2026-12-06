import { createLoader, parseAsString } from "nuqs/server";

/** Mês da tela de contas (`yyyy-MM`; vazio = mês atual): define o "previsto". */
export const accountsSearchParams = {
	mes: parseAsString.withDefault(""),
};

export const loadAccountsSearchParams = createLoader(accountsSearchParams);
