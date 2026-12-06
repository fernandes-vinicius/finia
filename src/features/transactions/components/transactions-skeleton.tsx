import { Card, CardContent } from "~/shared/components/ui/card";
import { Skeleton } from "~/shared/components/ui/skeleton";

const rowKeys = ["r1", "r2", "r3", "r4", "r5", "r6"];

export function TransactionsSkeleton() {
	return (
		<section
			className="flex flex-col gap-4"
			aria-busy="true"
			aria-label="Carregando transações"
		>
			<Skeleton className="h-12 w-64 rounded-full" />
			<div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
				<Skeleton className="h-72 rounded-xl lg:col-span-2" />
				<Skeleton className="hidden h-72 rounded-xl lg:block" />
			</div>
			<Card>
				<CardContent className="flex flex-col gap-4">
					{rowKeys.map((key) => (
						<Skeleton key={key} className="h-12 w-full" />
					))}
				</CardContent>
			</Card>
		</section>
	);
}
