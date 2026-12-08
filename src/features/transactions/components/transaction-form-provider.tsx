"use client";

import {
	createContext,
	type ReactNode,
	useContext,
	useMemo,
	useState,
} from "react";
import type { TransactionFormState } from "~/features/transactions/types/transaction-form-types";
import type {
	Transaction,
	TransactionType,
} from "~/features/transactions/types/transaction-types";

type TransactionFormContextValue = {
	state: TransactionFormState;
	openNew: (type: TransactionType) => void;
	openEdit: (transaction: Transaction) => void;
	openDuplicate: (transaction: Transaction) => void;
	close: () => void;
	/** Transação aberta no "Efetivar" (pagar/receber), ou null. */
	settling: Transaction | null;
	openSettle: (transaction: Transaction) => void;
	closeSettle: () => void;
	/** Transação aberta no detalhe rápido, ou null. */
	viewing: Transaction | null;
	openDetails: (transaction: Transaction) => void;
	closeDetails: () => void;
};

const TransactionFormContext =
	createContext<TransactionFormContextValue | null>(null);

const closedState: TransactionFormState = {
	open: false,
	mode: "create",
	type: "expense",
	transaction: null,
};

/**
 * Estado global do formulário de transação: qualquer botão "Novo" (sidebar,
 * FAB, linha da tabela) abre o mesmo diálogo.
 */
export function TransactionFormProvider({ children }: { children: ReactNode }) {
	const [state, setState] = useState<TransactionFormState>(closedState);
	const [settling, setSettling] = useState<Transaction | null>(null);
	const [viewing, setViewing] = useState<Transaction | null>(null);

	const value = useMemo<TransactionFormContextValue>(
		() => ({
			state,
			openNew: (type) =>
				setState({ open: true, mode: "create", type, transaction: null }),
			openEdit: (transaction) =>
				setState({
					open: true,
					mode: "edit",
					type: transaction.type,
					transaction,
				}),
			openDuplicate: (transaction) =>
				setState({
					open: true,
					mode: "duplicate",
					type: transaction.type,
					transaction,
				}),
			close: () => setState((current) => ({ ...current, open: false })),
			settling,
			openSettle: setSettling,
			closeSettle: () => setSettling(null),
			viewing,
			openDetails: setViewing,
			closeDetails: () => setViewing(null),
		}),
		[state, settling, viewing],
	);

	return (
		<TransactionFormContext.Provider value={value}>
			{children}
		</TransactionFormContext.Provider>
	);
}

export function useTransactionForm() {
	const context = useContext(TransactionFormContext);
	if (!context) {
		throw new Error("useTransactionForm precisa do <TransactionFormProvider>");
	}
	return context;
}
