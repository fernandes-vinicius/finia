"use client";

import {
	createContext,
	type ReactNode,
	useContext,
	useMemo,
	useState,
} from "react";
import type { Tag } from "~/features/tags/types/tag-types";

type TagFormState = { open: boolean; tag: Tag | null };

type TagFormContextValue = TagFormState & {
	openNew: () => void;
	openEdit: (tag: Tag) => void;
	close: () => void;
};

const TagFormContext = createContext<TagFormContextValue | null>(null);

/** "Nova tag" e "Renomear" abrem o mesmo painel. */
export function TagFormProvider({ children }: { children: ReactNode }) {
	const [state, setState] = useState<TagFormState>({ open: false, tag: null });
	const value = useMemo<TagFormContextValue>(
		() => ({
			...state,
			openNew: () => setState({ open: true, tag: null }),
			openEdit: (tag) => setState({ open: true, tag }),
			close: () => setState((current) => ({ ...current, open: false })),
		}),
		[state],
	);
	return (
		<TagFormContext.Provider value={value}>{children}</TagFormContext.Provider>
	);
}

export function useTagForm() {
	const context = useContext(TagFormContext);
	if (!context) throw new Error("useTagForm precisa do <TagFormProvider>");
	return context;
}
