"use client";

import { debounce, useQueryStates } from "nuqs";
import { transactionsSearchParams } from "~/features/transactions/search-params";
import { SearchIcon } from "~/shared/components/icons";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
} from "~/shared/components/ui/input-group";
import { cn } from "~/shared/lib/utils";

type TransactionSearchProps = {
	className?: string;
	autoFocus?: boolean;
};

/** Busca por descrição/categoria/observação (`?busca=`), com debounce. */
export function TransactionSearch({
	className,
	autoFocus,
}: TransactionSearchProps) {
	const [{ busca }, setParams] = useQueryStates(
		{
			busca: transactionsSearchParams.busca,
			pagina: transactionsSearchParams.pagina,
		},
		{ shallow: false, scroll: false },
	);
	return (
		<search className={cn("w-full sm:w-56", className)}>
			<InputGroup>
				<InputGroupAddon>
					<SearchIcon aria-hidden="true" />
				</InputGroupAddon>
				<InputGroupInput
					type="search"
					aria-label="Buscar transações"
					placeholder="Buscar"
					autoFocus={autoFocus}
					value={busca}
					onChange={(event) =>
						setParams(
							{ busca: event.target.value || null, pagina: null },
							{
								limitUrlUpdates: event.target.value ? debounce(300) : undefined,
							},
						)
					}
				/>
			</InputGroup>
		</search>
	);
}
