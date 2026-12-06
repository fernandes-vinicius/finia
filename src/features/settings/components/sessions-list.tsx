"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { authClient } from "~/features/auth/lib/auth-client";
import { authErrorMessage } from "~/features/auth/utils/auth-errors";
import type { ActiveSession } from "~/features/settings/types/settings-types";
import { describeUserAgent } from "~/features/settings/utils/describe-user-agent";
import { IconBadge } from "~/shared/components/icon-badge";
import { MonitorIcon, SmartphoneIcon } from "~/shared/components/icons";
import { Badge } from "~/shared/components/ui/badge";
import { Button } from "~/shared/components/ui/button";

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
	day: "numeric",
	month: "short",
	hour: "2-digit",
	minute: "2-digit",
	timeZone: "America/Sao_Paulo",
});

/** IPs de loopback (ex.: "::1", "0000:…:0000") viram "rede local". */
function describeIp(ip: string | null): string | null {
	if (!ip) return null;
	if (
		/^[0:]*1?$/.test(ip) ||
		ip === "127.0.0.1" ||
		ip.startsWith("::ffff:127.")
	)
		return "rede local";
	return ip;
}

const isMobileAgent = (userAgent: string | null) =>
	/iphone|android|ipad|mobile/i.test(userAgent ?? "");

/** Aparelhos conectados: a sessão atual primeiro; dá para encerrar as outras. */
export function SessionsList({ sessions }: { sessions: ActiveSession[] }) {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();
	const others = sessions.filter((session) => !session.isCurrent);

	const run = (action: () => Promise<{ error: unknown }>, success: string) =>
		startTransition(async () => {
			const { error } = await action();
			if (error) {
				toast.error(authErrorMessage(error as never));
				return;
			}
			toast.success(success);
			router.refresh();
		});

	return (
		<div className="flex flex-col gap-4">
			<ul className="flex flex-col divide-y">
				{sessions.map((session) => (
					<li key={session.id} className="flex items-center gap-3 py-3">
						<IconBadge
							icon={
								isMobileAgent(session.userAgent) ? SmartphoneIcon : MonitorIcon
							}
							tone="brand"
						/>
						<p className="flex min-w-0 flex-1 flex-col">
							<span className="flex items-center gap-2 font-medium">
								{describeUserAgent(session.userAgent)}
								{session.isCurrent ? (
									<Badge variant="secondary">Este aparelho</Badge>
								) : null}
							</span>
							<span className="truncate text-muted-foreground text-xs">
								Ativo em {dateFormat.format(new Date(session.updatedAt))}
								{describeIp(session.ipAddress)
									? ` · ${describeIp(session.ipAddress)}`
									: ""}
							</span>
						</p>
						{session.isCurrent ? null : (
							<Button
								variant="ghost"
								size="sm"
								disabled={isPending}
								onClick={() =>
									run(
										() => authClient.revokeSession({ token: session.token }),
										"Aparelho desconectado",
									)
								}
							>
								Sair
							</Button>
						)}
					</li>
				))}
			</ul>
			{others.length > 0 ? (
				<Button
					variant="outline"
					size="xl"
					className="self-end"
					disabled={isPending}
					onClick={() =>
						run(
							() => authClient.revokeOtherSessions(),
							"Saímos dos outros aparelhos",
						)
					}
				>
					Sair dos outros aparelhos
				</Button>
			) : (
				<p className="text-muted-foreground text-sm">
					Você só está conectado neste aparelho.
				</p>
			)}
		</div>
	);
}
