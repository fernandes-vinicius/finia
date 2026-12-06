// Barrel client-safe. Services e o loader (server-only) são importados pelo caminho direto.
export { BalanceHero } from "~/features/transactions/components/balance-hero";
export { BalanceOverviewCard } from "~/features/transactions/components/balance-overview-card";
export { MonthKpis } from "~/features/transactions/components/month-kpis";
export { NewTransactionMenu } from "~/features/transactions/components/new-transaction-menu";
export {
	TransactionFormProvider,
	useTransactionForm,
} from "~/features/transactions/components/transaction-form-provider";
export { TransactionHistory } from "~/features/transactions/components/transaction-history";
export { TransactionsSkeleton } from "~/features/transactions/components/transactions-skeleton";
export type {
	Transaction,
	TransactionFilters,
	TransactionSummary,
	TransactionType,
} from "~/features/transactions/types/transaction-types";
