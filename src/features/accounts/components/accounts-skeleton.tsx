import { Skeleton } from "~/shared/components/ui/skeleton";

const cards = ["a", "b", "c"];

export function AccountsSkeleton() {
	return (
		<section
			className="flex flex-col gap-4"
			aria-busy="true"
			aria-label="Carregando contas"
		>
			<Skeleton className="h-36 rounded-xl" />
			<div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
				{cards.map((key) => (
					<Skeleton key={key} className="h-80 rounded-xl" />
				))}
			</div>
		</section>
	);
}
