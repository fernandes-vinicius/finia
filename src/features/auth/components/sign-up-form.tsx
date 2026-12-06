"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { FormAlert } from "~/features/auth/components/form-alert";
import { authClient } from "~/features/auth/lib/auth-client";
import {
	PASSWORD_MIN,
	parseSignUp,
} from "~/features/auth/schemas/auth-schemas";
import { authErrorMessage } from "~/features/auth/utils/auth-errors";
import { PasswordInput } from "~/shared/components/password-input";
import { Button } from "~/shared/components/ui/button";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "~/shared/components/ui/field";
import { Input } from "~/shared/components/ui/input";

/** Criar conta com nome, e-mail e senha; já entra em seguida. */
export function SignUpForm() {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();
	const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
	const [formError, setFormError] = useState<string | null>(null);

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const result = parseSignUp(
			Object.fromEntries(new FormData(event.currentTarget)),
		);
		if (!result.success) {
			setErrors(result.errors);
			return;
		}
		setErrors({});
		setFormError(null);
		startTransition(async () => {
			const { error } = await authClient.signUp.email(result.data);
			if (error) {
				setFormError(authErrorMessage(error));
				return;
			}
			toast.success(
				`Conta criada. Boas-vindas, ${result.data.name.split(" ")[0]}!`,
			);
			router.replace("/dashboard");
			router.refresh();
		});
	}

	return (
		<form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
			<FormAlert message={formError} />
			<FieldGroup>
				<Field data-invalid={Boolean(errors.name) || undefined}>
					<FieldLabel htmlFor="name">Nome</FieldLabel>
					<Input
						id="name"
						name="name"
						autoComplete="name"
						placeholder="Como quer ser chamado"
						aria-invalid={Boolean(errors.name) || undefined}
					/>
					<FieldError>{errors.name}</FieldError>
				</Field>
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
					<FieldLabel htmlFor="password">Senha</FieldLabel>
					<PasswordInput
						id="password"
						name="password"
						autoComplete="new-password"
						aria-invalid={Boolean(errors.password) || undefined}
					/>
					<FieldDescription>
						Pelo menos {PASSWORD_MIN} caracteres.
					</FieldDescription>
					<FieldError>{errors.password}</FieldError>
				</Field>
				<Field data-invalid={Boolean(errors.confirmPassword) || undefined}>
					<FieldLabel htmlFor="confirmPassword">Repita a senha</FieldLabel>
					<PasswordInput
						id="confirmPassword"
						name="confirmPassword"
						autoComplete="new-password"
						aria-invalid={Boolean(errors.confirmPassword) || undefined}
					/>
					<FieldError>{errors.confirmPassword}</FieldError>
				</Field>
			</FieldGroup>
			<Button type="submit" size="xl" disabled={isPending}>
				{isPending ? "Criando sua conta…" : "Criar conta"}
			</Button>
		</form>
	);
}
