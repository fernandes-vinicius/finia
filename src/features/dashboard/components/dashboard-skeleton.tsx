import { Skeleton } from "~/shared/components/ui/skeleton";

export function DashboardSkeleton() {
	return (
		<section
			className="flex flex-col gap-4"
			aria-busy="true"
			aria-label="Carregando dashboard"
		>
			<Skeleton className="h-16 w-72 rounded-xl" />
			<div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
				<Skeleton className="h-80 rounded-xl lg:col-span-2" />
				<Skeleton className="h-80 rounded-xl" />
				<Skeleton className="h-72 rounded-xl" />
				<Skeleton className="h-72 rounded-xl" />
				<Skeleton className="h-72 rounded-xl" />
			</div>
		</section>
	);
}
