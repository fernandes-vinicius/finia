import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell, ResetPasswordForm } from "~/features/auth";
import { Skeleton } from "~/shared/components/ui/skeleton";

export const metadata: Metadata = {
	title: "Nova senha",
	robots: { index: false },
};

export default function ResetPasswordPage({
	searchParams,
}: PageProps<"/redefinir-senha">) {
	return (
		<AuthShell
			title="Crie uma nova senha"
			description="Escolha uma senha que você não usa em outros lugares."
		>
			<Suspense fallback={<Skeleton className="h-56 rounded-xl" />}>
				<ResetPasswordContent searchParams={searchParams} />
			</Suspense>
		</AuthShell>
	);
}

async function ResetPasswordContent({
	searchParams,
}: Pick<PageProps<"/redefinir-senha">, "searchParams">) {
	const { token, error } = await searchParams;
	// O Better Auth devolve `?error=INVALID_TOKEN` quando o link expirou.
	const valid = typeof token === "string" && token.length > 0 && !error;
	return <ResetPasswordForm token={valid ? token : null} />;
}
