import Link from "next/link";
import type { ReactNode } from "react";
import { BellIcon, SearchIcon, SettingsIcon } from "~/shared/components/icons";
import { ThemeToggle } from "~/shared/components/theme-toggle";
import { Button } from "~/shared/components/ui/button";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
} from "~/shared/components/ui/input-group";

/** Barra superior do desktop: busca global, avisos, ajustes e usuário. */
export function AppTopbar({ userMenu }: { userMenu: ReactNode }) {
	return (
		<header className="container-app hidden items-center gap-3 pt-4 md:flex">
			{/* Busca sem JS: envia para a lista de transações (?busca=). */}
			<search className="w-full max-w-md">
				<form action="/transacoes">
					<InputGroup>
						<InputGroupAddon>
							<SearchIcon aria-hidden="true" />
						</InputGroupAddon>
						<InputGroupInput
							name="busca"
							type="search"
							aria-label="Buscar transações"
							placeholder="Buscar transações, categorias…"
						/>
					</InputGroup>
				</form>
			</search>
			<div className="ml-auto flex items-center gap-2">
				<ThemeToggle />
				<Button
					variant="secondary"
					size="icon-lg"
					className="bg-card"
					aria-label="Avisos"
				>
					<BellIcon />
				</Button>
				<Button
					variant="secondary"
					size="icon-lg"
					className="bg-card"
					aria-label="Configurações"
					nativeButton={false}
					render={<Link href="/configuracoes" />}
				>
					<SettingsIcon />
				</Button>
				{userMenu}
			</div>
		</header>
	);
}
