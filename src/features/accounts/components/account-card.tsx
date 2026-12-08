import Link from "next/link";
import { AccountActions } from "~/features/accounts/components/account-actions";
import { AdjustBalanceButton } from "~/features/accounts/components/adjust-balance-button";
import type { AccountSummary } from "~/features/accounts/utils/account-summary";
import { accountTypeMeta } from "~/features/accounts/utils/account-type-meta";
import { Amount } from "~/shared/components/amount";
import { IconBadge } from "~/shared/components/icon-badge";
import { ChevronRightIcon } from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "~/shared/components/ui/card";
import { formatMonthName, type MonthKey } from "~/shared/lib/dates";

type AccountCardProps = {
	summary: AccountSummary;
	month: MonthKey;
};

/** Uma conta: saldo de hoje (grande), previsto no fim do mês e o movimento do mês. */
export function AccountCard({ summary, month }: AccountCardProps) {
	const { account } = summary;
	const meta = accountTypeMeta[account.type];
	const inCents = summary.monthIncomeCents + summary.monthTransfersInCents;
	const outCents = summary.monthExpenseCents + summary.monthTransfersOutCents;
	const monthName = formatMonthName(month);
	const flows = [
		{
			label: "Entrou",
			cents: inCents,
			tone: "income" as const,
			hint: summary.monthTransfersInCents > 0 ? "com transferências" : null,
		},
		{
			label: "Saiu",
			cents: outCents,
			tone: "expense" as const,
			hint: summary.monthTransfersOutCents > 0 ? "com transferências" : null,
		},
	];
	return (
		<Card className="h-full">
			<CardHeader className="flex items-center gap-3">
				<IconBadge icon={meta.icon} tone="brand" />
				<div className="flex min-w-0 flex-1 flex-col">
					<CardTitle className="font-normal text-xl">
						<h2 className="truncate">{account.name}</h2>
					</CardTitle>
					<CardDescription>{meta.label}</CardDescription>
				</div>
				<CardAction>
					<AccountActions account={account} />
				</CardAction>
			</CardHeader>
			<CardContent className="flex flex-col gap-5">
				<div className="flex flex-col gap-1">
					<span className="text-muted-foreground text-sm">Saldo de hoje</span>
					<div className="flex flex-wrap items-center justify-between gap-3">
						<Amount
							cents={summary.currentCents}
							size="xl"
							tone={summary.currentCents < 0 ? "expense" : "neutral"}
						/>
						<AdjustBalanceButton
							account={account}
							currentCents={summary.currentCents}
						/>
					</div>
					<p className="text-muted-foreground text-sm">
						Previsto no fim de {monthName}:{" "}
						<Amount
							cents={summary.forecastCents}
							size="sm"
							tone={summary.forecastCents < 0 ? "expense" : "neutral"}
						/>
					</p>
				</div>
				<dl className="grid grid-cols-2 gap-3">
					{flows.map((flow) => (
						<div
							key={flow.label}
							className="flex flex-col gap-0.5 rounded-md bg-muted p-3"
						>
							<dt className="text-muted-foreground text-sm">
								{flow.label} em {monthName}
							</dt>
							<dd className="flex flex-col">
								<Amount
									cents={flow.cents}
									tone={flow.cents === 0 ? "muted" : flow.tone}
								/>
								{flow.hint ? (
									<span className="text-muted-foreground text-xs">
										{flow.hint}
									</span>
								) : null}
							</dd>
						</div>
					))}
				</dl>
			</CardContent>
			<CardFooter>
				<Button
					variant="ghost"
					size="sm"
					nativeButton={false}
					render={
						<Link href={`/transacoes?contas=${account.id}&mes=${month}`} />
					}
				>
					Ver transações
					<ChevronRightIcon data-icon="inline-end" />
				</Button>
			</CardFooter>
		</Card>
	);
}
