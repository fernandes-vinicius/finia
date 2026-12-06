import { Skeleton } from "~/shared/components/ui/skeleton";

const cards = ["a", "b", "c", "d"];

export function LimitsSkeleton() {
	return (
		<section
			className="flex flex-col gap-4"
			aria-busy="true"
			aria-label="Carregando limites"
		>
			<Skeleton className="h-36 rounded-xl" />
			<Skeleton className="h-10 w-72 rounded-full" />
			<div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
				{cards.map((key) => (
					<Skeleton key={key} className="h-96 rounded-xl" />
				))}
			</div>
		</section>
	);
}
