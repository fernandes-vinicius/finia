"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
	isNavItemActive,
	navItems,
} from "~/shared/components/layout/nav-items";
import { cn } from "~/shared/lib/utils";

type BottomNavProps = {
	/** Botão central "Novo", injetado pelo layout. */
	action?: ReactNode;
};

/** Barra inferior flutuante do mobile, com o "Novo" elevado no centro. */
export function BottomNav({ action }: BottomNavProps) {
	const pathname = usePathname();
	const items = navItems.filter((item) => item.mobile);
	const middle = Math.ceil(items.length / 2);

	const renderItem = (item: (typeof items)[number]) => {
		const active = isNavItemActive(pathname, item.href);
		return (
			<li key={item.href} className="min-w-0 flex-1">
				<Link
					href={item.href}
					aria-current={active ? "page" : undefined}
					className={cn(
						"flex min-w-0 flex-col items-center gap-1 py-2 font-medium text-muted-foreground text-xs transition-colors",
						active && "font-medium text-foreground",
					)}
				>
					<item.icon aria-hidden="true" className="size-5 shrink-0" />
					<span className="w-full truncate text-center leading-none">
						{item.shortLabel}
					</span>
				</Link>
			</li>
		);
	};

	return (
		<nav
			aria-label="Navegação principal"
			className="fixed inset-x-3 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 rounded-xl bg-card shadow-lg md:hidden"
		>
			<ul className="flex h-18 items-center px-1">
				{items.slice(0, middle).map(renderItem)}
				<li className="-mt-8 flex w-16 flex-none justify-center">{action}</li>
				{items.slice(middle).map(renderItem)}
			</ul>
		</nav>
	);
}
