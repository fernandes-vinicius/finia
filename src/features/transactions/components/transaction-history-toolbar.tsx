"use client";

import { useQueryStates } from "nuqs";
import { useState } from "react";
import type { Account } from "~/features/accounts/types/account-types";
import type { Category } from "~/features/categories/types/category-types";
import { TransactionFiltersSheet } from "~/features/transactions/components/transaction-filters-sheet";
import { TransactionSearch } from "~/features/transactions/components/transaction-search";
import { TransactionTypeSelect } from "~/features/transactions/components/transaction-type-select";
import { transactionsSearchParams } from "~/features/transactions/search-params";
import { SearchIcon, XIcon } from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";

type TransactionHistoryToolbarProps = {
	categories: Category[];
	accounts: Account[];
};

/**
 * Como no Mobills: menu de tipo à esquerda e ações em ícones à direita.
 * No celular a busca abre embaixo ao tocar na lupa; no desktop fica sempre visível.
 */
export function TransactionHistoryToolbar({
	categories,
	accounts,
}: TransactionHistoryToolbarProps) {
	const [{ busca }] = useQueryStates({ busca: transactionsSearchParams.busca });
	const [searchOpen, setSearchOpen] = useState(Boolean(busca));
	return (
		<div className="flex w-full flex-col gap-3 md:w-auto">
			<div className="flex items-center gap-2">
				<TransactionTypeSelect />
				<div className="ml-auto flex items-center gap-2">
					<TransactionSearch className="hidden md:block" />
					<Button
						variant="secondary"
						size="icon-lg"
						className="size-11 rounded-full md:hidden"
						aria-label={searchOpen ? "Fechar busca" : "Buscar transações"}
						aria-expanded={searchOpen}
						onClick={() => setSearchOpen((open) => !open)}
					>
						{searchOpen ? <XIcon /> : <SearchIcon />}
					</Button>
					<TransactionFiltersSheet
						categories={categories}
						accounts={accounts}
					/>
				</div>
			</div>
			{searchOpen ? (
				<TransactionSearch className="md:hidden" autoFocus />
			) : null}
		</div>
	);
}
