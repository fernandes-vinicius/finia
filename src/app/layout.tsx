import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import { AppProviders } from "~/providers/app-providers";
import { appConfig } from "~/shared/lib/app-config";
import { cn } from "~/shared/lib/utils";
import "./globals.css";

const inter = Inter({
	subsets: ["latin"],
	variable: "--font-sans",
	display: "swap",
});
const outfit = Outfit({
	subsets: ["latin"],
	weight: ["300", "400", "500"],
	variable: "--font-heading",
	display: "swap",
});

export const metadata: Metadata = {
	title: {
		default: `${appConfig.name} · ${appConfig.tagline}`,
		template: `%s · ${appConfig.name}`,
	},
	description: appConfig.description,
	applicationName: appConfig.name,
	appleWebApp: {
		capable: true,
		title: appConfig.name,
		statusBarStyle: "default",
	},
	formatDetection: { telephone: false },
};

export const viewport: Viewport = {
	viewportFit: "cover",
	themeColor: [
		{ media: "(prefers-color-scheme: light)", color: "#eff0f4" },
		{ media: "(prefers-color-scheme: dark)", color: "#141519" },
	],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html
			lang="pt-BR"
			suppressHydrationWarning
			className={cn(inter.variable, outfit.variable, "antialiased")}
		>
			<body className="min-h-dvh">
				<AppProviders>{children}</AppProviders>
			</body>
		</html>
	);
}
