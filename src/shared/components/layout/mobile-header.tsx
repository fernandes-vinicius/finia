import Link from "next/link";
import type { ReactNode } from "react";
import { BellIcon, SearchIcon } from "~/shared/components/icons";
import { ThemeToggle } from "~/shared/components/theme-toggle";
import { Button } from "~/shared/components/ui/button";

/** Topo do mobile: saudação + atalhos de busca e avisos. */
export function MobileHeader({ userMenu }: { userMenu: ReactNode }) {
	return (
		<header className="flex items-center justify-between px-4 pt-5 pb-2 md:hidden">
			{userMenu}
			<div className="flex gap-2">
				<ThemeToggle />
				<Button
					variant="secondary"
					size="icon-lg"
					className="bg-card"
					aria-label="Buscar transações"
					nativeButton={false}
					render={<Link href="/transacoes#historico" />}
				>
					<SearchIcon />
				</Button>
				<Button
					variant="secondary"
					size="icon-lg"
					className="bg-card"
					aria-label="Avisos"
				>
					<BellIcon />
				</Button>
			</div>
		</header>
	);
}
