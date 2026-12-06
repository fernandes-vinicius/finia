"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { authClient } from "~/features/auth/lib/auth-client";
import { authErrorMessage } from "~/features/auth/utils/auth-errors";
import { LogOutIcon, SettingsIcon } from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "~/shared/components/ui/dropdown-menu";
import { UserAvatar } from "~/shared/components/user-avatar";
import type { SessionUser } from "~/shared/types/session-user";

type UserMenuProps = {
	user: SessionUser;
	/** `chip`: avatar + nome (topo do desktop); `greeting`: "Olá, Nome" (topo do celular). */
	variant?: "chip" | "greeting";
};

/** Menu da conta: dados do usuário, Configurações e Sair. */
export function UserMenu({ user, variant = "chip" }: UserMenuProps) {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();
	const firstName = user.name.split(" ")[0];

	const signOut = () =>
		startTransition(async () => {
			const { error } = await authClient.signOut();
			if (error) {
				toast.error(authErrorMessage(error));
				return;
			}
			router.replace("/entrar");
			router.refresh();
		});

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					variant === "chip" ? (
						<Button
							variant="secondary"
							className="h-12 gap-2.5 rounded-full bg-card py-1.5 pr-4 pl-1.5"
							aria-label={`Conta de ${user.name}`}
						/>
					) : (
						<Button
							variant="ghost"
							className="h-auto gap-2.5 rounded-full p-0 pr-2"
							aria-label={`Conta de ${user.name}`}
						/>
					)
				}
			>
				<UserAvatar user={user} size="lg" />
				{variant === "chip" ? (
					<span className="font-medium text-sm">{user.name}</span>
				) : (
					<span className="flex flex-col items-start leading-tight">
						<span className="font-normal text-muted-foreground text-xs">
							Olá,
						</span>
						<span className="font-medium">{firstName}</span>
					</span>
				)}
			</DropdownMenuTrigger>
			<DropdownMenuContent
				align={variant === "chip" ? "end" : "start"}
				className="min-w-60"
			>
				<DropdownMenuGroup>
					<DropdownMenuLabel className="flex flex-col gap-0.5">
						<span className="font-medium text-foreground">{user.name}</span>
						<span className="font-normal text-muted-foreground text-xs">
							{user.email}
						</span>
					</DropdownMenuLabel>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuItem render={<Link href="/configuracoes" />}>
					<SettingsIcon />
					Configurações
				</DropdownMenuItem>
				<DropdownMenuItem
					variant="destructive"
					disabled={isPending}
					onClick={signOut}
				>
					<LogOutIcon />
					{isPending ? "Saindo…" : "Sair"}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
