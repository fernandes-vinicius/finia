import { ShellProviders } from "~/providers/shell-providers";

export default function AuthLayout({ children }: LayoutProps<"/">) {
	return <ShellProviders>{children}</ShellProviders>;
}
