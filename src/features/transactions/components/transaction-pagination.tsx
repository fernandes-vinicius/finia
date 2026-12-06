import {
	serializeTransactionsSearchParams,
	type TransactionsSearchParams,
} from "~/features/transactions/search-params";
import {
	Pagination,
	PaginationContent,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
} from "~/shared/components/ui/pagination";

type TransactionPaginationProps = {
	params: TransactionsSearchParams;
	page: number;
	pageCount: number;
	total: number;
	perPage: number;
};

/** Paginação com links reais (funciona sem JS e é rastreável). */
export function TransactionPagination({
	params,
	page,
	pageCount,
	total,
	perPage,
}: TransactionPaginationProps) {
	const first = (page - 1) * perPage + 1;
	const last = Math.min(page * perPage, total);
	const href = (target: number) =>
		serializeTransactionsSearchParams("/transacoes", {
			...params,
			pagina: target,
		});

	return (
		<div className="flex flex-col items-center justify-between gap-3 px-4 sm:flex-row">
			<p className="text-muted-foreground text-sm">
				{first}–{last} de {total}
			</p>
			{pageCount > 1 ? (
				<Pagination className="mx-0 w-auto">
					<PaginationContent>
						<PaginationItem>
							<PaginationPrevious
								text="Anterior"
								href={href(page - 1)}
								aria-disabled={page === 1}
								tabIndex={page === 1 ? -1 : undefined}
							/>
						</PaginationItem>
						{Array.from({ length: pageCount }, (_, index) => index + 1).map(
							(target) => (
								<PaginationItem key={target}>
									<PaginationLink
										href={href(target)}
										isActive={target === page}
									>
										{target}
									</PaginationLink>
								</PaginationItem>
							),
						)}
						<PaginationItem>
							<PaginationNext
								text="Próxima"
								href={href(page + 1)}
								aria-disabled={page === pageCount}
								tabIndex={page === pageCount ? -1 : undefined}
							/>
						</PaginationItem>
					</PaginationContent>
				</Pagination>
			) : null}
		</div>
	);
}
