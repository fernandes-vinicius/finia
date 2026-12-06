"use client";

import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import type { MonthPoint } from "~/features/transactions/utils/monthly-series";
import {
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "~/shared/components/ui/chart";
import { formatBRL } from "~/shared/lib/money";

const config = {
	income: { label: "Receitas", color: "var(--chart-1)" },
	expense: { label: "Despesas", color: "var(--chart-3)" },
} satisfies ChartConfig;

/** Linhas suaves de receitas x despesas por mês (estilo da referência). */
export function MonthlyBalanceChart({ data }: { data: MonthPoint[] }) {
	const points = data.map((point) => ({
		label: point.label,
		income: point.incomeCents / 100,
		expense: point.expenseCents / 100,
	}));
	return (
		<ChartContainer config={config} className="aspect-auto h-60 w-full">
			<AreaChart data={points} margin={{ left: 16, right: 16, top: 8 }}>
				<defs>
					<linearGradient id="fill-income" x1="0" y1="0" x2="0" y2="1">
						<stop
							offset="0%"
							stopColor="var(--color-income)"
							stopOpacity={0.35}
						/>
						<stop
							offset="100%"
							stopColor="var(--color-income)"
							stopOpacity={0}
						/>
					</linearGradient>
					<linearGradient id="fill-expense" x1="0" y1="0" x2="0" y2="1">
						<stop
							offset="0%"
							stopColor="var(--color-expense)"
							stopOpacity={0.3}
						/>
						<stop
							offset="100%"
							stopColor="var(--color-expense)"
							stopOpacity={0}
						/>
					</linearGradient>
				</defs>
				<CartesianGrid vertical={false} strokeDasharray="4 6" />
				<XAxis
					dataKey="label"
					tickLine={false}
					axisLine={false}
					tickMargin={10}
				/>
				<ChartTooltip
					cursor={false}
					content={
						<ChartTooltipContent
							indicator="dot"
							formatter={(value, name) => (
								<span className="flex w-full justify-between gap-4">
									<span className="text-muted-foreground">
										{config[name as keyof typeof config]?.label}
									</span>
									<span className="font-medium tabular-nums">
										{formatBRL(Number(value) * 100)}
									</span>
								</span>
							)}
						/>
					}
				/>
				<Area
					dataKey="income"
					type="monotone"
					stroke="var(--color-income)"
					strokeWidth={2.5}
					fill="url(#fill-income)"
					isAnimationActive={false}
				/>
				<Area
					dataKey="expense"
					type="monotone"
					stroke="var(--color-expense)"
					strokeWidth={2.5}
					fill="url(#fill-expense)"
					isAnimationActive={false}
				/>
			</AreaChart>
		</ChartContainer>
	);
}
