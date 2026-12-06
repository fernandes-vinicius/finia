import { Skeleton } from "~/shared/components/ui/skeleton";

export function SettingsSkeleton() {
	return (
		<section
			className="flex flex-col gap-4"
			aria-busy="true"
			aria-label="Carregando configurações"
		>
			<Skeleton className="h-10 w-full max-w-lg rounded-full" />
			<Skeleton className="h-64 rounded-xl" />
		</section>
	);
}
