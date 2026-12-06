"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ChevronLeftIcon } from "~/shared/components/icons";
import {
	isNavItemActive,
	navItems,
} from "~/shared/components/layout/nav-items";
import { Logo } from "~/shared/components/logo";
import { InstallAppCard } from "~/shared/components/pwa/install-app-card";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarRail,
	useSidebar,
} from "~/shared/components/ui/sidebar";
import { cn } from "~/shared/lib/utils";

type AppSidebarProps = {
	/** Ação principal (botão "Novo"), injetada pelo layout. */
	action?: ReactNode;
};

/** Navegação do desktop, flutuando sobre o chão cinza. */
export function AppSidebar({ action }: AppSidebarProps) {
	const pathname = usePathname();
	const { state, toggleSidebar } = useSidebar();
	const collapsed = state === "collapsed";
	return (
		<Sidebar
			variant="floating"
			collapsible="icon"
			aria-label="Navegação principal"
		>
			<SidebarHeader className="relative gap-6 p-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-2">
				<Link
					href="/dashboard"
					aria-label="Ir para o dashboard"
					className="px-1"
				>
					<Logo />
				</Link>
				{action}
			</SidebarHeader>
			<SidebarContent>
				<SidebarGroup>
					<SidebarGroupContent>
						<SidebarMenu className="gap-1">
							{navItems.map((item) => {
								const active = isNavItemActive(pathname, item.href);
								return (
									<SidebarMenuItem key={item.href}>
										<SidebarMenuButton
											className="h-11"
											isActive={active}
											tooltip={item.label}
											render={
												<Link
													href={item.href}
													aria-current={active ? "page" : undefined}
												/>
											}
										>
											<item.icon />
											<span>{item.label}</span>
										</SidebarMenuButton>
									</SidebarMenuItem>
								);
							})}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>
			<SidebarFooter className="p-3">
				<InstallAppCard />
			</SidebarFooter>

			{/* Botão flutuante no meio da borda (como no Mobills): longe do logo, aberta ou recolhida. */}
			<button
				type="button"
				onClick={toggleSidebar}
				aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
				aria-expanded={!collapsed}
				className="absolute top-1/2 -right-2 z-30 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border bg-card text-foreground shadow-md transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
			>
				<ChevronLeftIcon
					aria-hidden="true"
					className={cn(
						"size-4 transition-transform",
						collapsed && "rotate-180",
					)}
				/>
			</button>
			<SidebarRail
				title="Recolher ou expandir o menu"
				aria-label="Recolher ou expandir o menu"
			/>
		</Sidebar>
	);
}
