import Link from "next/link";
import { LimitStatusBadge } from "~/features/limits/components/limit-status-badge";
import type { LimitProgress } from "~/features/limits/types/limit-types";
import { limitHint } from "~/features/limits/utils/limit-copy";
import { Amount } from "~/shared/components/amount";
import { PlusIcon } from "~/shared/components/icons";
import { ProgressMeter } from "~/shared/components/progress-meter";
import { Button } from "~/shared/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/shared/components/ui/card";
import { formatBRL } from "~/shared/lib/money";

/** Limites de gasto com barra hachurada e situação (diferencial do Finia). */
export function LimitsCard({ limits }: { limits: LimitProgress[] }) {
	return (
		<Card className="h-full">
			<CardHeader>
				<CardTitle className="font-normal text-xl">Limites de gasto</CardTitle>
				<CardDescription>Renovam toda segunda e todo dia 1º.</CardDescription>
				<CardAction>
					<Button
						variant="outline"
						size="sm"
						nativeButton={false}
						render={<Link href="/limites" />}
					>
						<PlusIcon />
						Novo limite
					</Button>
				</CardAction>
			</CardHeader>
			<CardContent>
				<ul className="flex flex-col gap-5">
					{limits.map((progress) => (
						<li key={progress.limit.id} className="flex flex-col gap-2">
							<div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
								<p className="flex items-center gap-2 font-medium">
									{progress.limit.name}
									<LimitStatusBadge status={progress.status} />
								</p>
								<p className="text-sm">
									<Amount
										cents={progress.spentCents}
										size="sm"
										className="font-medium"
									/>
									<span className="text-muted-foreground">
										{" "}
										/ {formatBRL(progress.limit.amountCents)}
									</span>
								</p>
							</div>
							<ProgressMeter
								value={progress.percent}
								status={progress.status}
								label={`${progress.limit.name}: ${progress.percent}% do limite`}
							/>
							<p className="text-muted-foreground text-xs">
								{limitHint(progress)}
							</p>
						</li>
					))}
				</ul>
			</CardContent>
		</Card>
	);
}
