"use client";

import { useTheme } from "next-themes";
import { MoonIcon, SunIcon } from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";
import { cn } from "~/shared/lib/utils";

/**
 * Alterna claro/escuro. Os dois ícones ficam no HTML e o CSS (`dark:`) mostra
 * o certo, então não há diferença entre servidor e cliente na hidratação.
 */
export function ThemeToggle({ className }: { className?: string }) {
	const { resolvedTheme, setTheme } = useTheme();
	return (
		<Button
			variant="secondary"
			size="icon-lg"
			className={cn("bg-card", className)}
			aria-label="Alternar tema claro/escuro"
			onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
		>
			<MoonIcon className="dark:hidden" />
			<SunIcon className="hidden dark:block" />
		</Button>
	);
}
