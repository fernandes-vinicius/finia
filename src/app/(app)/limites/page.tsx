import type { Metadata } from "next";
import { Suspense } from "react";
import {
	LimitCard,
	LimitFormProvider,
	LimitPeriodFilter,
	LimitsEmpty,
	LimitsHowItWorks,
	LimitsSkeleton,
	LimitsSummary,
	NewLimitButton,
} from "~/features/limits";
import { LimitsFormLoader } from "~/features/limits/components/limits-form-loader";
import { loadLimitsSearchParams } from "~/features/limits/search-params";
import { getLimitsOverview } from "~/features/limits/services/limit-service";
import { getUserScope } from "~/features/settings/services/user-scope";
import { PageHeader } from "~/shared/components/page-header";

export const metadata: Metadata = {
	title: "Limites de gasto",
	description:
		"Defina quanto quer gastar por semana ou por mês e acompanhe sem fazer conta.",
};

const periodMap = {
	todos: null,
	semanal: "weekly",
	mensal: "monthly",
} as const;

export default function LimitsPage({ searchParams }: PageProps<"/limites">) {
	return (
		<LimitFormProvider>
			<main className="container-app flex flex-col gap-4 py-2 md:py-6">
				<PageHeader
					title="Limites de gasto"
					description="Quanto você quer gastar, e quanto ainda pode."
					actions={<NewLimitButton />}
				/>
				<Suspense fallback={<LimitsSkeleton />}>
					<LimitsContent searchParams={searchParams} />
				</Suspense>
				<LimitsHowItWorks />
			</main>
			<Suspense fallback={null}>
				<LimitsFormLoader />
			</Suspense>
		</LimitFormProvider>
	);
}

async function LimitsContent({
	searchParams,
}: Pick<PageProps<"/limites">, "searchParams">) {
	const { periodo } = await loadLimitsSearchParams(searchParams);
	const scope = await getUserScope();
	const { items, summary } = await getLimitsOverview(scope, periodMap[periodo]);

	return (
		<>
			<LimitsSummary summary={summary} />
			<LimitPeriodFilter />
			{items.length === 0 ? (
				<LimitsEmpty />
			) : (
				<section
					aria-label="Seus limites"
					className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
				>
					{items.map((item) => (
						<LimitCard
							key={item.progress.limit.id}
							progress={item.progress}
							history={item.history}
						/>
					))}
				</section>
			)}
		</>
	);
}
