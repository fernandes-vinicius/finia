"use client";

import { NuqsAdapter } from "nuqs/adapters/next/app";
import type { ReactNode } from "react";
import { Toaster } from "~/shared/components/ui/sonner";
import { TooltipProvider } from "~/shared/components/ui/tooltip";

/** Providers só da área logada (mantém JS fora das páginas públicas). */
export function ShellProviders({ children }: { children: ReactNode }) {
	return (
		<NuqsAdapter>
			<TooltipProvider>
				{children}
				<Toaster position="top-center" richColors={false} />
			</TooltipProvider>
		</NuqsAdapter>
	);
}
