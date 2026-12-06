"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { FormAlert } from "~/features/auth/components/form-alert";
import { authClient } from "~/features/auth/lib/auth-client";
import { parseSignIn } from "~/features/auth/schemas/auth-schemas";
import { authErrorMessage } from "~/features/auth/utils/auth-errors";
import { PasswordInput } from "~/shared/components/password-input";
import { Button } from "~/shared/components/ui/button";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "~/shared/components/ui/field";
import { Input } from "~/shared/components/ui/input";

/** Entrar com e-mail e senha. `redirectTo` vem de `?voltar=` (só caminhos internos). */
export function SignInForm({ redirectTo }: { redirectTo: string }) {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();
	const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
	const [formError, setFormError] = useState<string | null>(null);

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const result = parseSignIn(
			Object.fromEntries(new FormData(event.currentTarget)),
		);
		if (!result.success) {
			setErrors(result.errors);
			return;
		}
		setErrors({});
		setFormError(null);
		startTransition(async () => {
			const { error } = await authClient.signIn.email(result.data);
			if (error) {
				setFormError(authErrorMessage(error));
				return;
			}
			router.replace(redirectTo);
			router.refresh();
		});
	}

	return (
		<form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
			<FormAlert message={formError} />
			<FieldGroup>
				<Field data-invalid={Boolean(errors.email) || undefined}>
					<FieldLabel htmlFor="email">E-mail</FieldLabel>
					<Input
						id="email"
						name="email"
						type="email"
						autoComplete="email"
						inputMode="email"
						placeholder="voce@exemplo.com"
						aria-invalid={Boolean(errors.email) || undefined}
					/>
					<FieldError>{errors.email}</FieldError>
				</Field>
				<Field data-invalid={Boolean(errors.password) || undefined}>
					<div className="flex items-center justify-between">
						<FieldLabel htmlFor="password">Senha</FieldLabel>
						<Link
							href="/esqueci-a-senha"
							className="text-primary text-sm underline-offset-4 hover:underline"
						>
							Esqueci a senha
						</Link>
					</div>
					<PasswordInput
						id="password"
						name="password"
						autoComplete="current-password"
						aria-invalid={Boolean(errors.password) || undefined}
					/>
					<FieldError>{errors.password}</FieldError>
				</Field>
			</FieldGroup>
			<Button type="submit" size="xl" disabled={isPending}>
				{isPending ? "Entrando…" : "Entrar"}
			</Button>
		</form>
	);
}
