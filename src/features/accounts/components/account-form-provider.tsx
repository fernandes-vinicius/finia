"use client";

import {
	createContext,
	type ReactNode,
	useContext,
	useMemo,
	useState,
} from "react";
import type { Account } from "~/features/accounts/types/account-types";

type AccountFormContextValue = {
	open: boolean;
	account: Account | null;
	openNew: () => void;
	openEdit: (account: Account) => void;
	close: () => void;
};

const AccountFormContext = createContext<AccountFormContextValue | null>(null);

/** "Nova conta" e "Editar" abrem o mesmo diálogo. */
export function AccountFormProvider({ children }: { children: ReactNode }) {
	const [state, setState] = useState<{
		open: boolean;
		account: Account | null;
	}>({ open: false, account: null });
	const value = useMemo<AccountFormContextValue>(
		() => ({
			...state,
			openNew: () => setState({ open: true, account: null }),
			openEdit: (account) => setState({ open: true, account }),
			close: () => setState((current) => ({ ...current, open: false })),
		}),
		[state],
	);
	return (
		<AccountFormContext.Provider value={value}>
			{children}
		</AccountFormContext.Provider>
	);
}

export function useAccountForm() {
	const context = useContext(AccountFormContext);
	if (!context)
		throw new Error("useAccountForm precisa do <AccountFormProvider>");
	return context;
}
