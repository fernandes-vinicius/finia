"use client";

import {
	createContext,
	type ReactNode,
	useContext,
	useMemo,
	useState,
} from "react";
import type {
	Category,
	CategoryKind,
} from "~/features/categories/types/category-types";

type CategoryFormState = {
	open: boolean;
	category: Category | null;
	kind: CategoryKind;
};

type CategoryFormContextValue = CategoryFormState & {
	openNew: (kind?: CategoryKind) => void;
	openEdit: (category: Category) => void;
	close: () => void;
};

const CategoryFormContext = createContext<CategoryFormContextValue | null>(
	null,
);

/** "Nova categoria" e "Editar" abrem o mesmo painel. */
export function CategoryFormProvider({ children }: { children: ReactNode }) {
	const [state, setState] = useState<CategoryFormState>({
		open: false,
		category: null,
		kind: "expense",
	});
	const value = useMemo<CategoryFormContextValue>(
		() => ({
			...state,
			openNew: (kind = "expense") =>
				setState({ open: true, category: null, kind }),
			openEdit: (category) =>
				setState({ open: true, category, kind: category.kind }),
			close: () => setState((current) => ({ ...current, open: false })),
		}),
		[state],
	);
	return (
		<CategoryFormContext.Provider value={value}>
			{children}
		</CategoryFormContext.Provider>
	);
}

export function useCategoryForm() {
	const context = useContext(CategoryFormContext);
	if (!context)
		throw new Error("useCategoryForm precisa do <CategoryFormProvider>");
	return context;
}
