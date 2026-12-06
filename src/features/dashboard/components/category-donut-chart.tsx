"use client";

import { Cell, Pie, PieChart } from "recharts";
import { type ChartConfig, ChartContainer } from "~/shared/components/ui/chart";

export type DonutSlice = {
	key: string;
	name: string;
	cents: number;
	/** Token de cor, ex.: "var(--chart-1)". */
	color: string;
};

/** Rosca fina da distribuição por categoria. */
export function CategoryDonutChart({ slices }: { slices: DonutSlice[] }) {
	const config = Object.fromEntries(
		slices.map((slice) => [
			slice.key,
			{ label: slice.name, color: slice.color },
		]),
	) satisfies ChartConfig;
	return (
		<ChartContainer config={config} className="aspect-square h-44">
			<PieChart>
				<Pie
					data={slices}
					dataKey="cents"
					nameKey="name"
					innerRadius="74%"
					outerRadius="100%"
					paddingAngle={3}
					cornerRadius={8}
					stroke="none"
					isAnimationActive={false}
				>
					{slices.map((slice) => (
						<Cell key={slice.key} fill={`var(--color-${slice.key})`} />
					))}
				</Pie>
			</PieChart>
		</ChartContainer>
	);
}
