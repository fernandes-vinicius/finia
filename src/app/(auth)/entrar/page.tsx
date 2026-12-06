import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell, SignInForm, safeRedirect } from "~/features/auth";
import { Skeleton } from "~/shared/components/ui/skeleton";

export const metadata: Metadata = {
	title: "Entrar",
	description:
		"Entre no Finia e acompanhe suas receitas, despesas e limites de gasto.",
};

export default function SignInPage({ searchParams }: PageProps<"/entrar">) {
	return (
		<AuthShell
			title="Que bom te ver"
			description="Entre para ver como está o seu dinheiro."
			footer={
				<>
					Ainda não tem conta?{" "}
					<Link
						href="/criar-conta"
						className="font-medium text-primary underline-offset-4 hover:underline"
					>
						Criar conta
					</Link>
				</>
			}
		>
			<Suspense fallback={<Skeleton className="h-64 rounded-xl" />}>
				<SignInContent searchParams={searchParams} />
			</Suspense>
		</AuthShell>
	);
}

async function SignInContent({
	searchParams,
}: Pick<PageProps<"/entrar">, "searchParams">) {
	const { voltar } = await searchParams;
	return (
		<SignInForm
			redirectTo={safeRedirect(typeof voltar === "string" ? voltar : null)}
		/>
	);
}
