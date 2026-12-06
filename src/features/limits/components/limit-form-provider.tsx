"use client";

import {
	createContext,
	type ReactNode,
	useContext,
	useMemo,
	useState,
} from "react";
import type { LimitFormState } from "~/features/limits/types/limit-form-types";
import type { SpendingLimit } from "~/features/limits/types/limit-types";

type LimitFormContextValue = {
	state: LimitFormState;
	openNew: () => void;
	openEdit: (limit: SpendingLimit) => void;
	close: () => void;
};

const LimitFormContext = createContext<LimitFormContextValue | null>(null);

/** Estado do formulário de limite: "Novo limite" e "Editar" abrem o mesmo diálogo. */
export function LimitFormProvider({ children }: { children: ReactNode }) {
	const [state, setState] = useState<LimitFormState>({
		open: false,
		limit: null,
	});
	const value = useMemo<LimitFormContextValue>(
		() => ({
			state,
			openNew: () => setState({ open: true, limit: null }),
			openEdit: (limit) => setState({ open: true, limit }),
			close: () => setState((current) => ({ ...current, open: false })),
		}),
		[state],
	);
	return (
		<LimitFormContext.Provider value={value}>
			{children}
		</LimitFormContext.Provider>
	);
}

export function useLimitForm() {
	const context = useContext(LimitFormContext);
	if (!context) throw new Error("useLimitForm precisa do <LimitFormProvider>");
	return context;
}
