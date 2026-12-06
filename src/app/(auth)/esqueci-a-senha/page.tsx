import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, ForgotPasswordForm } from "~/features/auth";

export const metadata: Metadata = {
	title: "Esqueci a senha",
	robots: { index: false },
};

export default function ForgotPasswordPage() {
	return (
		<AuthShell
			title="Esqueceu a senha?"
			description="Digite o e-mail da sua conta e enviamos um link para criar uma nova."
			footer={
				<Link
					href="/entrar"
					className="font-medium text-primary underline-offset-4 hover:underline"
				>
					Voltar para entrar
				</Link>
			}
		>
			<ForgotPasswordForm />
		</AuthShell>
	);
}
