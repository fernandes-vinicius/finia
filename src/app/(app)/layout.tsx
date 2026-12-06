import type { Metadata } from "next";
import { Suspense } from "react";
import { CurrentUserMenu } from "~/features/auth/components/current-user-menu";
import {
	NewTransactionMenu,
	TransactionFormProvider,
} from "~/features/transactions";
import { TransactionFormLoader } from "~/features/transactions/components/transaction-form-loader";
import { ShellProviders } from "~/providers/shell-providers";
import { AppSidebar } from "~/shared/components/layout/app-sidebar";
import { AppTopbar } from "~/shared/components/layout/app-topbar";
import { BottomNav } from "~/shared/components/layout/bottom-nav";
import { MobileHeader } from "~/shared/components/layout/mobile-header";
import { SidebarInset, SidebarProvider } from "~/shared/components/ui/sidebar";
import { Skeleton } from "~/shared/components/ui/skeleton";

export const metadata: Metadata = {
	// Área logada: fora dos buscadores.
	robots: { index: false, follow: false },
};

export default function AppLayout({ children }: LayoutProps<"/">) {
	return (
		<ShellProviders>
			<TransactionFormProvider>
				<SidebarProvider>
					<AppSidebar action={<NewTransactionMenu />} />
					<SidebarInset className="pb-28 md:pb-8">
						<MobileHeader
							userMenu={
								<Suspense
									fallback={<Skeleton className="h-10 w-32 rounded-full" />}
								>
									<CurrentUserMenu variant="greeting" />
								</Suspense>
							}
						/>
						<AppTopbar
							userMenu={
								<Suspense
									fallback={<Skeleton className="h-12 w-48 rounded-full" />}
								>
									<CurrentUserMenu variant="chip" />
								</Suspense>
							}
						/>
						{children}
					</SidebarInset>
					<BottomNav action={<NewTransactionMenu variant="fab" />} />
				</SidebarProvider>
				<Suspense fallback={null}>
					<TransactionFormLoader />
				</Suspense>
			</TransactionFormProvider>
		</ShellProviders>
	);
}
