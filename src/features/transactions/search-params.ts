import {
	createLoader,
	createSerializer,
	parseAsArrayOf,
	parseAsInteger,
	parseAsString,
	parseAsStringLiteral,
} from "nuqs/server";

/**
 * Estado da tela de transações na URL. Os mesmos parsers servem para o
 * loader no servidor (SSR) e para `useQueryStates` nos controles do cliente.
 */
export const transactionTypeOptions = [
	"all",
	"expense",
	"income",
	"transfer",
] as const;
export const transactionStatusOptions = ["all", "paid", "pending"] as const;

export const transactionsSearchParams = {
	/** `yyyy-MM`; vazio = mês atual (resolvido no servidor). */
	mes: parseAsString.withDefault(""),
	tipo: parseAsStringLiteral(transactionTypeOptions).withDefault("all"),
	busca: parseAsString.withDefault(""),
	categorias: parseAsArrayOf(parseAsString).withDefault([]),
	contas: parseAsArrayOf(parseAsString).withDefault([]),
	situacao: parseAsStringLiteral(transactionStatusOptions).withDefault("all"),
	pagina: parseAsInteger.withDefault(1),
};

export type TransactionsSearchParams = Awaited<
	ReturnType<typeof loadTransactionsSearchParams>
>;

export const loadTransactionsSearchParams = createLoader(
	transactionsSearchParams,
);

/** Monta links (paginação) preservando os filtros atuais. */
export const serializeTransactionsSearchParams = createSerializer(
	transactionsSearchParams,
	{
		clearOnDefault: true,
	},
);
