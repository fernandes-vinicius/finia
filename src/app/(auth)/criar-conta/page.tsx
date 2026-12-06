import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, SignUpForm } from "~/features/auth";

export const metadata: Metadata = {
	title: "Criar conta",
	description: "Crie sua conta no Finia e organize suas finanças em minutos.",
};

export default function SignUpPage() {
	return (
		<AuthShell
			title="Crie sua conta"
			description="Leva menos de um minuto. Depois é só registrar seus gastos."
			footer={
				<>
					Já tem conta?{" "}
					<Link
						href="/entrar"
						className="font-medium text-primary underline-offset-4 hover:underline"
					>
						Entrar
					</Link>
				</>
			}
		>
			<SignUpForm />
		</AuthShell>
	);
}
