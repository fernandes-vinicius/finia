import Link from "next/link";
import type { AccountBalance } from "~/features/accounts/types/account-balance-types";
import { accountTypeMeta } from "~/features/accounts/utils/account-type-meta";
import { Amount } from "~/shared/components/amount";
import { IconBadge } from "~/shared/components/icon-badge";
import { Button } from "~/shared/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/shared/components/ui/card";

/** Saldo de cada conta (pago até hoje), como o bloco "Contas" do Mobills. */
export function AccountsCard({ balances }: { balances: AccountBalance[] }) {
	return (
		<Card className="h-full">
			<CardHeader>
				<CardTitle className="font-normal text-xl">
					<h2>Contas</h2>
				</CardTitle>
				<CardDescription>Saldo de hoje em cada conta.</CardDescription>
				<CardAction>
					<Button
						variant="ghost"
						size="sm"
						nativeButton={false}
						render={<Link href="/contas" />}
					>
						Ver todas
					</Button>
				</CardAction>
			</CardHeader>
			<CardContent>
				<ul className="flex flex-col gap-1">
					{balances.map(({ account, balanceCents }) => {
						const meta = accountTypeMeta[account.type];
						return (
							<li
								key={account.id}
								className="flex items-center gap-3 rounded-md py-2"
							>
								<IconBadge icon={meta.icon} tone="brand" />
								<p className="flex min-w-0 flex-1 flex-col">
									<span className="truncate font-medium">{account.name}</span>
									<span className="text-muted-foreground text-xs">
										{meta.label}
									</span>
								</p>
								<Amount
									cents={balanceCents}
									tone={balanceCents < 0 ? "expense" : "neutral"}
								/>
							</li>
						);
					})}
				</ul>
			</CardContent>
		</Card>
	);
}
