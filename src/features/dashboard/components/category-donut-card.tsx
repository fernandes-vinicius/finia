import {
	CategoryDonutChart,
	type DonutSlice,
} from "~/features/dashboard/components/category-donut-chart";
import type { CategoryBreakdown } from "~/features/transactions/utils/category-breakdown";
import { Amount } from "~/shared/components/amount";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/shared/components/ui/card";
import { cn } from "~/shared/lib/utils";

const palettes = {
	expense: ["chart-3", "chart-2", "chart-1", "chart-4", "chart-5"],
	income: ["chart-1", "chart-2", "chart-4", "chart-3", "chart-5"],
} as const;

// Classes literais para o Tailwind gerar as cores da legenda.
const dotClass: Record<string, string> = {
	"chart-1": "bg-chart-1",
	"chart-2": "bg-chart-2",
	"chart-3": "bg-chart-3",
	"chart-4": "bg-chart-4",
	"chart-5": "bg-chart-5",
};

type CategoryDonutCardProps = {
	title: string;
	description: string;
	kind: keyof typeof palettes;
	breakdown: CategoryBreakdown;
};

/** "Despesas por categoria" / "Receitas por categoria" do Mobills. */
export function CategoryDonutCard({
	title,
	description,
	kind,
	breakdown,
}: CategoryDonutCardProps) {
	const slices = breakdown.slices.map((slice, index) => {
		const token = slice.category
			? palettes[kind][index % palettes[kind].length]
			: "chart-5";
		return {
			key: slice.category?.id ?? "outros",
			name: slice.category?.name ?? "Outros",
			cents: slice.cents,
			percent: slice.percent,
			color: `var(--${token})`,
			dot: dotClass[token],
		};
	});
	const chartSlices: DonutSlice[] = slices.map(
		({ key, name, cents, color }) => ({ key, name, cents, color }),
	);
	return (
		<Card className="h-full">
			<CardHeader>
				<CardTitle className="font-normal text-xl">
					<h2>{title}</h2>
				</CardTitle>
				<CardDescription>{description}</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col items-center gap-5">
				{slices.length === 0 ? (
					<p className="py-10 text-muted-foreground text-sm">
						Nada por aqui neste mês.
					</p>
				) : (
					<>
						<figure
							role="img"
							aria-label={`${title}: ${slices.map((s) => `${s.name} ${s.percent}%`).join(", ")}`}
							className="relative"
						>
							<CategoryDonutChart slices={chartSlices} />
							<figcaption className="absolute inset-0 flex flex-col items-center justify-center">
								<span className="text-muted-foreground text-xs">Total</span>
								<Amount cents={breakdown.totalCents} size="md" />
							</figcaption>
						</figure>
						<ul className="flex w-full flex-col gap-2 text-sm">
							{slices.map((slice) => (
								<li key={slice.key} className="flex items-center gap-2">
									<span
										aria-hidden="true"
										className={cn("size-2.5 rounded-full", slice.dot)}
									/>
									<span className="truncate">{slice.name}</span>
									<span className="ml-auto font-heading tabular-nums">
										{slice.percent}%
									</span>
								</li>
							))}
						</ul>
					</>
				)}
			</CardContent>
		</Card>
	);
}
